import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env, validateEnvironment } from '../src/config/environment.js';
import { Invitation } from '../src/models/Invitation.js';
import { JoinRequest } from '../src/models/JoinRequest.js';
import { Squad } from '../src/models/Squad.js';
import { User } from '../src/models/User.js';
import { resetGitHubFetcher, setGitHubFetcher } from '../src/services/github.service.js';

const ts = Date.now();
const testEmails = [
  `p2_owner_${ts}@guildforge.test`,
  `p2_member_${ts}@guildforge.test`,
  `p2_third_${ts}@guildforge.test`,
  `p2_ghnew_${ts}@guildforge.test`,
];
const testUsernames = [
  `p2_owner_${ts}`,
  `p2_member_${ts}`,
  `p2_third_${ts}`,
  `p2_gh_${ts}`,
];

let server = null;
let baseUrl = '';
const createdSquadIds = [];

function mergeCookies(...cookies) {
  const map = new Map();
  cookies
    .flat()
    .filter(Boolean)
    .forEach((raw) => {
      raw.split(';').forEach((part) => {
        const eq = part.indexOf('=');
        if (eq > 0) {
          const name = part.slice(0, eq).trim();
          const val = part.slice(eq + 1).trim();
          if (
            !['Path', 'HttpOnly', 'SameSite', 'Secure', 'Max-Age', 'Expires'].includes(name)
          ) {
            map.set(name, val);
          }
        }
      });
    });
  return Array.from(map.entries())
    .map(([k, v]) => `${k}=${v}`)
    .join('; ');
}

function extractCookiesFromSetHeader(res) {
  if (typeof res.headers.getSetCookie === 'function') {
    return res.headers.getSetCookie().map((line) => line.split(';')[0]);
  }
  const single = res.headers.get('set-cookie');
  return single ? [single.split(';')[0]] : [];
}

async function request(path, { method = 'GET', body, cookie, headers = {} } = {}) {
  const reqHeaders = { ...headers };
  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }
  if (cookie) {
    reqHeaders.Cookie = cookie;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers: reqHeaders,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    redirect: 'manual',
  });

  const cookies = extractCookiesFromSetHeader(res);
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  return { status: res.status, json, cookies };
}

function makeJsonResponse(data, status = 200, extraHeaders = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: {
      get: (k) => extraHeaders[k.toLowerCase()] ?? null,
    },
    async json() {
      return data;
    },
  };
}

async function runTests() {
  validateEnvironment();
  await connectDB();

  const app = createApp();
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  // =====================================================================
  // 1. Register test developers for Discovery & Squads
  // =====================================================================
  console.log('1. Creating test developers...');
  const ownerReg = await request('/api/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Alpha Owner',
      username: testUsernames[0],
      email: testEmails[0],
      password: 'Password123',
      confirmPassword: 'Password123',
    },
  });
  assert.equal(ownerReg.status, 201);
  const ownerCookie = mergeCookies(ownerReg.cookies);
  const ownerId = ownerReg.json.data.user.id;

  const memberReg = await request('/api/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Beta Builder',
      username: testUsernames[1],
      email: testEmails[1],
      password: 'Password123',
      confirmPassword: 'Password123',
    },
  });
  assert.equal(memberReg.status, 201);
  const memberCookie = mergeCookies(memberReg.cookies);
  const memberId = memberReg.json.data.user.id;

  const thirdReg = await request('/api/auth/register', {
    method: 'POST',
    body: {
      fullName: 'Gamma Engineer',
      username: testUsernames[2],
      email: testEmails[2],
      password: 'Password123',
      confirmPassword: 'Password123',
    },
  });
  assert.equal(thirdReg.status, 201);
  const thirdCookie = mergeCookies(thirdReg.cookies);
  const thirdId = thirdReg.json.data.user.id;

  // Populate skills & profiles for Discovery filters/sorting
  await request('/api/users/me', {
    method: 'PUT',
    cookie: ownerCookie,
    body: {
      bio: 'Manual Bio Preserved',
      specialization: 'AI Systems Architect',
      experienceLevel: 'Expert',
      availability: 'Available',
      technicalInterests: ['AI Agents'],
      preferredProjectCategories: ['AI/ML'],
    },
  });
  await request('/api/users/me/skills', {
    method: 'PATCH',
    cookie: ownerCookie,
    body: {
      skills: { frontend: 7, backend: 9, aiMl: 10, uiUx: 5, devOps: 8, vibeCoding: 9 },
      technologies: { aiMl: ['Python', 'RAG'], backend: ['Node.js'] },
    },
  });

  await request('/api/users/me', {
    method: 'PUT',
    cookie: memberCookie,
    body: {
      specialization: 'UI/UX & Frontend',
      experienceLevel: 'Advanced',
      availability: 'Open to Hackathons',
    },
  });
  await request('/api/users/me/skills', {
    method: 'PATCH',
    cookie: memberCookie,
    body: {
      skills: { frontend: 9, backend: 4, aiMl: 3, uiUx: 10, devOps: 3, vibeCoding: 8 },
      technologies: { frontend: ['React', 'Tailwind CSS'] },
    },
  });

  // =====================================================================
  // 2. GitHub OAuth & API Tests (Mocked GitHub HTTP)
  // =====================================================================
  console.log('2. Testing GitHub OAuth PKCE, state CSRF, linking, sync, and disconnect...');
  const ghNumericIdNew = String(900000000 + (ts % 100000));
  const ghNumericIdExisting = String(800000000 + (ts % 100000));

  setGitHubFetcher(async (url) => {
    if (url.includes('login/oauth/access_token')) {
      return makeJsonResponse({ access_token: 'gho_mock_token_new' });
    }
    if (url.endsWith('/user')) {
      return makeJsonResponse({
        id: Number(ghNumericIdNew),
        login: testUsernames[3],
        name: 'GitHub New Dev',
        avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4',
        html_url: `https://github.com/${testUsernames[3]}`,
        bio: 'Synced GH Bio',
        public_repos: 14,
        followers: 42,
        following: 10,
      });
    }
    if (url.endsWith('/user/emails')) {
      return makeJsonResponse([
        { email: testEmails[3], primary: true, verified: true },
      ]);
    }
    if (url.includes('/user/repos')) {
      return makeJsonResponse([
        {
          id: 101,
          name: 'guildforge-demo',
          full_name: `${testUsernames[3]}/guildforge-demo`,
          description: 'Sample repo',
          language: 'JavaScript',
          stargazers_count: 15,
          forks_count: 3,
          html_url: `https://github.com/${testUsernames[3]}/guildforge-demo`,
          updated_at: '2026-12-01T00:00:00Z',
          private: false,
        },
      ]);
    }
    return makeJsonResponse({ message: 'Not found' }, 404);
  });

  // Initiate OAuth login
  const ghInit = await request('/api/auth/github?mode=login&format=json');
  assert.equal(ghInit.status, 200);
  assert.ok(ghInit.json.data.authorizeUrl.includes('code_challenge_method=S256'));
  const oauthStateCookie = mergeCookies(ghInit.cookies);
  const validState = ghInit.json.data.state;

  // Invalid state rejected
  const badStateRes = await request(
    `/api/auth/github/callback?code=abc&state=tampered_state&format=json`,
    { cookie: oauthStateCookie, headers: { Accept: 'application/json' } }
  );
  assert.equal(badStateRes.status, 401);

  // Missing code rejected
  const missingCodeRes = await request(
    `/api/auth/github/callback?state=${validState}&format=json`,
    { cookie: oauthStateCookie, headers: { Accept: 'application/json' } }
  );
  assert.equal(missingCodeRes.status, 400);

  // Valid new GitHub user signup
  const validGhRes = await request(
    `/api/auth/github/callback?code=valid_code&state=${validState}&format=json`,
    { cookie: oauthStateCookie, headers: { Accept: 'application/json' } }
  );
  assert.equal(validGhRes.status, 201);
  const ghUserCookie = mergeCookies(validGhRes.cookies);
  assert.equal(validGhRes.json.data.user.github.username, testUsernames[3]);

  // Passwordless GitHub-only user cannot disconnect without setting password
  const blockedDisconnect = await request('/api/github/disconnect', {
    method: 'DELETE',
    cookie: ghUserCookie,
  });
  assert.equal(blockedDisconnect.status, 400);

  // GitHub API error handling during callback
  const ghInitErr = await request('/api/auth/github?mode=login&format=json');
  setGitHubFetcher(async () => makeJsonResponse({ message: 'GitHub upstream down' }, 502));
  const upstreamErrRes = await request(
    `/api/auth/github/callback?code=valid_code&state=${ghInitErr.json.data.state}&format=json`,
    { cookie: mergeCookies(ghInitErr.cookies), headers: { Accept: 'application/json' } }
  );
  assert.equal(upstreamErrRes.status, 502);

  // Existing password account refuses unauthenticated email auto-linking
  const ghInitCollision = await request('/api/auth/github?mode=login&format=json');
  setGitHubFetcher(async (url) => {
    if (url.includes('login/oauth/access_token')) {
      return makeJsonResponse({ access_token: 'gho_mock_token_collision' });
    }
    if (url.endsWith('/user')) {
      return makeJsonResponse({
        id: Number(ghNumericIdExisting),
        login: `gh_owner_${ts}`,
        name: 'GH Name',
        public_repos: 9,
        followers: 5,
        following: 2,
      });
    }
    if (url.endsWith('/user/emails')) {
      return makeJsonResponse([{ email: testEmails[0], primary: true, verified: true }]);
    }
    return makeJsonResponse([], 200);
  });

  const autoLinkBlocked = await request(
    `/api/auth/github/callback?code=valid_code&state=${ghInitCollision.json.data.state}&format=json`,
    { cookie: mergeCookies(ghInitCollision.cookies), headers: { Accept: 'application/json' } }
  );
  assert.equal(autoLinkBlocked.status, 409);

  // Authenticated owner connects GitHub explicitly (?mode=connect)
  const ghConnectInit = await request('/api/auth/github?mode=connect&format=json', {
    cookie: ownerCookie,
  });
  assert.equal(ghConnectInit.status, 200);
  const ghConnectRes = await request(
    `/api/auth/github/callback?code=valid_code&state=${ghConnectInit.json.data.state}&format=json`,
    {
      cookie: mergeCookies(ownerCookie, ghConnectInit.cookies),
      headers: { Accept: 'application/json' },
    }
  );
  assert.equal(ghConnectRes.status, 200);
  assert.equal(ghConnectRes.json.data.user.bio, 'Manual Bio Preserved');
  assert.equal(ghConnectRes.json.data.user.github.id, ghNumericIdExisting);

  // Duplicate GitHub identity cannot be linked to another account (member)
  const ghDupInit = await request('/api/auth/github?mode=connect&format=json', {
    cookie: memberCookie,
  });
  const ghDupRes = await request(
    `/api/auth/github/callback?code=valid_code&state=${ghDupInit.json.data.state}&format=json`,
    {
      cookie: mergeCookies(memberCookie, ghDupInit.cookies),
      headers: { Accept: 'application/json' },
    }
  );
  assert.equal(ghDupRes.status, 409);

  // GitHub profile, repos, sync, rate-limit, and disconnect for owner
  const ghProfRes = await request('/api/github/profile', { cookie: ownerCookie });
  assert.equal(ghProfRes.status, 200);
  assert.equal(ghProfRes.json.data.github.publicRepos, 9);

  setGitHubFetcher(async (url) => {
    if (url.endsWith('/user')) {
      return makeJsonResponse({
        id: Number(ghNumericIdExisting),
        login: `gh_owner_${ts}`,
        bio: 'Overwritten GH Bio',
        public_repos: 22,
        followers: 15,
        following: 4,
      });
    }
    if (url.includes('/user/repos')) {
      return makeJsonResponse([
        {
          id: 202,
          name: 'agent-engine',
          description: 'Public repo',
          language: 'Python',
          stargazers_count: 50,
          forks_count: 8,
          html_url: 'https://github.com/example/agent-engine',
          updated_at: '2026-12-10T00:00:00Z',
          private: false,
        },
      ]);
    }
    return makeJsonResponse([], 200);
  });

  const ghReposRes = await request('/api/github/repositories', { cookie: ownerCookie });
  assert.equal(ghReposRes.status, 200);
  assert.equal(ghReposRes.json.data.repositories[0].name, 'agent-engine');

  const ghSyncRes = await request('/api/github/sync', {
    method: 'POST',
    cookie: ownerCookie,
    body: { overwriteProfile: false },
  });
  assert.equal(ghSyncRes.status, 200);
  assert.equal(ghSyncRes.json.data.github.publicRepos, 22);
  assert.equal(ghSyncRes.json.data.user.bio, 'Manual Bio Preserved');

  // Rate limit error handling
  setGitHubFetcher(async () =>
    makeJsonResponse({ message: 'API rate limit exceeded' }, 403, {
      'x-ratelimit-remaining': '0',
    })
  );
  const ghRateRes = await request('/api/github/repositories', { cookie: ownerCookie });
  assert.equal(ghRateRes.status, 429);

  // Disconnect works for password-enabled user
  const ghDisconnectRes = await request('/api/github/disconnect', {
    method: 'DELETE',
    cookie: ownerCookie,
  });
  assert.equal(ghDisconnectRes.status, 200);
  assert.equal(ghDisconnectRes.json.data.user.github, null);
  resetGitHubFetcher();

  // =====================================================================
  // 3. Developer Discovery Tests
  // =====================================================================
  console.log('3. Testing developer discovery search, filters, sorting, and pagination...');
  const discSearch = await request(
    `/api/discovery/developers?q=Python&skills=aiMl&minProficiency=8&sort=skill&page=1&limit=5`
  );
  assert.equal(discSearch.status, 200);
  assert.ok(discSearch.json.data.developers.some((d) => d.username === testUsernames[0]));
  assert.ok(discSearch.json.data.pagination.totalResults >= 1);

  const discEmpty = await request(`/api/discovery/developers?q=nonexistent_tech_xyz_${ts}`);
  assert.equal(discEmpty.status, 200);
  assert.equal(discEmpty.json.data.developers.length, 0);
  assert.equal(discEmpty.json.data.pagination.totalResults, 0);

  const discDetail = await request(`/api/discovery/developers/${testUsernames[1]}`);
  assert.equal(discDetail.status, 200);
  assert.equal(discDetail.json.data.developer.skills.uiUx, 10);

  // =====================================================================
  // 4. Squads & Membership Lifecycle Tests
  // =====================================================================
  console.log('4. Testing squad CRUD, join requests, invitations, capacity, roles, and leave...');
  const createSquadRes = await request('/api/squads', {
    method: 'POST',
    cookie: ownerCookie,
    body: {
      name: `AlphaSquad_${ts}`,
      description: 'Testing Phase 2 squad lifecycle',
      projectTitle: 'Squad Engine',
      category: 'AI/ML',
      technologies: ['React', 'Node.js', 'MongoDB'],
      requiredSkills: { frontend: 8, backend: 8, aiMl: 9, uiUx: 6, devOps: 5, vibeCoding: 7 },
      requiredRoles: [
        { role: 'Frontend Developer', skill: 'Frontend', status: 'Open' },
        { role: 'Backend Developer', skill: 'Backend', status: 'Open' },
      ],
      maximumMembers: 2,
      collaborationMode: 'remote',
      visibility: 'public',
    },
  });
  assert.equal(createSquadRes.status, 201);
  const squadId = createSquadRes.json.data.squad.id;
  createdSquadIds.push(squadId);
  assert.equal(createSquadRes.json.data.squad.activeMemberCount, 1);

  // Unauthorized edit blocked
  const unauthEdit = await request(`/api/squads/${squadId}`, {
    method: 'PUT',
    cookie: memberCookie,
    body: { name: 'Hacked Squad' },
  });
  assert.equal(unauthEdit.status, 403);

  // Owner updates squad
  const ownerEdit = await request(`/api/squads/${squadId}`, {
    method: 'PUT',
    cookie: ownerCookie,
    body: { description: 'Updated squad description' },
  });
  assert.equal(ownerEdit.status, 200);
  assert.equal(ownerEdit.json.data.squad.description, 'Updated squad description');

  // Discover squads
  const discoverSq = await request(`/api/squads/discover?q=AlphaSquad_${ts}`);
  assert.equal(discoverSq.status, 200);
  assert.equal(discoverSq.json.data.squads.length, 1);

  // Member submits join request & cancels it
  const jr1 = await request(`/api/squads/${squadId}/join-requests`, {
    method: 'POST',
    cookie: memberCookie,
    body: {
      role: 'Frontend Developer',
      intro: 'React specialist',
      motivation: 'Love the stack',
    },
  });
  assert.equal(jr1.status, 201);
  const jr1Id = jr1.json.data.joinRequest.id;

  // Duplicate pending request blocked
  const jrDup = await request(`/api/squads/${squadId}/join-requests`, {
    method: 'POST',
    cookie: memberCookie,
    body: { role: 'Frontend Developer', intro: 'Again', motivation: 'Again' },
  });
  assert.equal(jrDup.status, 409);

  // Cancel own request
  const jrCancel = await request(`/api/squads/${squadId}/join-requests/${jr1Id}`, {
    method: 'DELETE',
    cookie: memberCookie,
  });
  assert.equal(jrCancel.status, 200);

  // Submit new request & accept it (fills capacity 2/2)
  const jr2 = await request(`/api/squads/${squadId}/join-requests`, {
    method: 'POST',
    cookie: memberCookie,
    body: {
      role: 'Frontend Developer',
      intro: 'React specialist',
      motivation: 'Ready to build',
    },
  });
  assert.equal(jr2.status, 201);
  const jr2Id = jr2.json.data.joinRequest.id;

  const jrAccept = await request(`/api/squads/${squadId}/join-requests/${jr2Id}/accept`, {
    method: 'PATCH',
    cookie: ownerCookie,
  });
  assert.equal(jrAccept.status, 200);
  assert.equal(jrAccept.json.data.squad.activeMemberCount, 2);
  assert.equal(jrAccept.json.data.squad.status, 'full');

  // Capacity restriction: 3rd user cannot submit join request or be invited while full
  const jrFullBlocked = await request(`/api/squads/${squadId}/join-requests`, {
    method: 'POST',
    cookie: thirdCookie,
    body: { role: 'Backend Developer', intro: 'Backend', motivation: 'Join' },
  });
  assert.equal(jrFullBlocked.status, 400);

  // Owner increases maxMembers to 3, invites 3rd user
  const expandRes = await request(`/api/squads/${squadId}`, {
    method: 'PUT',
    cookie: ownerCookie,
    body: { maximumMembers: 3 },
  });
  assert.equal(expandRes.status, 200);
  assert.equal(expandRes.json.data.squad.status, 'recruiting');

  const invRes = await request(`/api/squads/${squadId}/invitations`, {
    method: 'POST',
    cookie: ownerCookie,
    body: { userId: thirdId, role: 'Backend Developer' },
  });
  assert.equal(invRes.status, 201);
  const invId = invRes.json.data.invitation.id;

  // Duplicate invitation blocked
  const invDup = await request(`/api/squads/${squadId}/invitations`, {
    method: 'POST',
    cookie: ownerCookie,
    body: { userId: thirdId, role: 'Backend Developer' },
  });
  assert.equal(invDup.status, 409);

  // Wrong user cannot accept someone else's invitation
  const wrongAccept = await request(`/api/invitations/${invId}/accept`, {
    method: 'PATCH',
    cookie: memberCookie,
  });
  assert.equal(wrongAccept.status, 403);

  // Third user accepts invitation
  const invAccept = await request(`/api/invitations/${invId}/accept`, {
    method: 'PATCH',
    cookie: thirdCookie,
  });
  assert.equal(invAccept.status, 200);
  assert.equal(invAccept.json.data.squad.activeMemberCount, 3);

  // Role updates & owner protection
  const promoteRes = await request(`/api/squads/${squadId}/members/${memberId}/role`, {
    method: 'PATCH',
    cookie: ownerCookie,
    body: { role: 'Admin' },
  });
  assert.equal(promoteRes.status, 200);

  const removeOwnerBlocked = await request(`/api/squads/${squadId}/members/${ownerId}`, {
    method: 'DELETE',
    cookie: memberCookie,
  });
  assert.equal(removeOwnerBlocked.status, 403);

  // Third user leaves squad
  const thirdLeave = await request(`/api/squads/${squadId}/leave`, {
    method: 'POST',
    cookie: thirdCookie,
    body: {},
  });
  assert.equal(thirdLeave.status, 200);

  // Owner leaves squad and transfers ownership to member
  const ownerLeave = await request(`/api/squads/${squadId}/leave`, {
    method: 'POST',
    cookie: ownerCookie,
    body: { nextLeaderId: memberId },
  });
  assert.equal(ownerLeave.status, 200);

  // Old owner can no longer delete; new owner can delete squad
  const oldOwnerDelete = await request(`/api/squads/${squadId}`, {
    method: 'DELETE',
    cookie: ownerCookie,
  });
  assert.equal(oldOwnerDelete.status, 403);

  const newOwnerDelete = await request(`/api/squads/${squadId}`, {
    method: 'DELETE',
    cookie: memberCookie,
  });
  assert.equal(newOwnerDelete.status, 200);

  console.log('ALL PHASE 2 BACKEND TESTS PASSED!');
}

try {
  await runTests();
} finally {
  resetGitHubFetcher();
  if (createdSquadIds.length > 0) {
    await JoinRequest.deleteMany({ squad: { $in: createdSquadIds } });
    await Invitation.deleteMany({ squad: { $in: createdSquadIds } });
    await Squad.deleteMany({ _id: { $in: createdSquadIds } });
  }
  await User.deleteMany({ email: { $in: testEmails } });
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
}
