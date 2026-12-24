import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { createApp } from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { env, validateEnvironment } from '../src/config/environment.js';
import { User } from '../src/models/User.js';

const testSuffix = Date.now();
const testUsers = [
  {
    fullName: 'Phase One Tester',
    username: `p1_tester_${testSuffix}`,
    email: `p1_tester_${testSuffix}@guildforge.test`,
    password: 'Password123',
    confirmPassword: 'Password123',
  },
  {
    fullName: 'Phase One Secondary',
    username: `p1_second_${testSuffix}`,
    email: `p1_second_${testSuffix}@guildforge.test`,
    password: 'Password123',
    confirmPassword: 'Password123',
  },
];

let server = null;
let baseUrl = '';
const createdEmails = testUsers.map((u) => u.email.toLowerCase());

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
  });

  const setCookie = res.headers.get('set-cookie');
  let json = null;
  try {
    json = await res.json();
  } catch {
    json = null;
  }

  return { status: res.status, json, setCookie };
}

function extractAuthCookie(setCookieHeader) {
  if (!setCookieHeader) return '';
  const match = setCookieHeader.match(new RegExp(`${env.cookieName}=[^;]+`));
  return match ? match[0] : '';
}

async function runTests() {
  validateEnvironment();

  // 1. Database tests
  console.log('1. Testing invalid MongoDB rejection...');
  await assert.rejects(
    () => connectDB('mongodb://127.0.0.1:27999/nonexistent_db'),
    /ECONNREFUSED|Server selection timed out|connect/i
  );

  console.log('2. Connecting to existing guildforge MongoDB...');
  await connectDB();

  const app = createApp();
  server = app.listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;

  // Health check
  const healthRes = await request('/api/health');
  assert.equal(healthRes.status, 200);
  assert.equal(healthRes.json.success, true);
  assert.equal(healthRes.json.data.databaseStatus, 'connected');
  assert.ok(healthRes.json.data.timestamp);

  // 2. Registration tests
  console.log('3. Testing registration validation, hashing, and duplicates...');
  const missingFieldsRes = await request('/api/auth/register', {
    method: 'POST',
    body: { email: 'incomplete@guildforge.test' },
  });
  assert.equal(missingFieldsRes.status, 422);

  const invalidEmailRes = await request('/api/auth/register', {
    method: 'POST',
    body: { ...testUsers[0], email: 'not-an-email' },
  });
  assert.equal(invalidEmailRes.status, 422);

  const weakPasswordRes = await request('/api/auth/register', {
    method: 'POST',
    body: { ...testUsers[0], password: '123', confirmPassword: '123' },
  });
  assert.equal(weakPasswordRes.status, 422);

  const validRegRes = await request('/api/auth/register', {
    method: 'POST',
    body: { ...testUsers[0], role: 'admin' }, // attempt privilege escalation
  });
  assert.equal(validRegRes.status, 201);
  assert.equal(validRegRes.json.data.user.role, 'user');
  assert.equal(validRegRes.json.data.user.password, undefined);
  const user1Cookie = extractAuthCookie(validRegRes.setCookie);
  assert.ok(user1Cookie.includes(`${env.cookieName}=`));

  // Verify password is hashed in DB
  const dbUser = await User.findOne({ email: testUsers[0].email }).select('+password');
  assert.ok(dbUser.password.startsWith('$2'));
  assert.notEqual(dbUser.password, testUsers[0].password);

  const dupEmailRes = await request('/api/auth/register', {
    method: 'POST',
    body: { ...testUsers[0], username: `different_${testSuffix}` },
  });
  assert.equal(dupEmailRes.status, 409);

  const dupUsernameRes = await request('/api/auth/register', {
    method: 'POST',
    body: { ...testUsers[0], email: `different_${testSuffix}@guildforge.test` },
  });
  assert.equal(dupUsernameRes.status, 409);

  // Register second user for cross-user visibility checks
  const reg2Res = await request('/api/auth/register', {
    method: 'POST',
    body: testUsers[1],
  });
  assert.equal(reg2Res.status, 201);
  const user2Cookie = extractAuthCookie(reg2Res.setCookie);

  // 3. Login & Logout tests
  console.log('4. Testing login, logout, and forgot/reset password...');
  const wrongPassRes = await request('/api/auth/login', {
    method: 'POST',
    body: { identifier: testUsers[0].email, password: 'WrongPassword1' },
  });
  assert.equal(wrongPassRes.status, 401);

  const nonexistentRes = await request('/api/auth/login', {
    method: 'POST',
    body: { identifier: `missing_${testSuffix}@guildforge.test`, password: 'Password123' },
  });
  assert.equal(nonexistentRes.status, 401);
  assert.equal(wrongPassRes.json.message, nonexistentRes.json.message);

  const loginByUsernameRes = await request('/api/auth/login', {
    method: 'POST',
    body: { identifier: testUsers[0].username, password: testUsers[0].password },
  });
  assert.equal(loginByUsernameRes.status, 200);
  const activeCookie = extractAuthCookie(loginByUsernameRes.setCookie);

  const authMeRes = await request('/api/auth/me', { cookie: activeCookie });
  assert.equal(authMeRes.status, 200);
  assert.equal(authMeRes.json.data.user.username, testUsers[0].username);

  // Forgot & Reset password flow
  const forgotRes = await request('/api/auth/forgot-password', {
    method: 'POST',
    body: { email: testUsers[0].email },
  });
  assert.equal(forgotRes.status, 200);
  const rawToken = dbUser.createPasswordResetToken();
  await dbUser.save({ validateBeforeSave: false });

  const resetRes = await request('/api/auth/reset-password', {
    method: 'POST',
    body: {
      token: rawToken,
      password: 'NewPassword456',
      confirmPassword: 'NewPassword456',
    },
  });
  assert.equal(resetRes.status, 200);

  // Single-use token check
  const reuseResetRes = await request('/api/auth/reset-password', {
    method: 'POST',
    body: {
      token: rawToken,
      password: 'AnotherPassword789',
      confirmPassword: 'AnotherPassword789',
    },
  });
  assert.equal(reuseResetRes.status, 400);

  // Login with new password
  const reLoginRes = await request('/api/auth/login', {
    method: 'POST',
    body: { identifier: testUsers[0].email, password: 'NewPassword456' },
  });
  assert.equal(reLoginRes.status, 200);
  const freshCookie = extractAuthCookie(reLoginRes.setCookie);

  // Logout
  const logoutRes = await request('/api/auth/logout', { method: 'POST', cookie: freshCookie });
  assert.equal(logoutRes.status, 200);
  assert.ok(logoutRes.setCookie.includes(`${env.cookieName}=;`));

  // 4. Profile, Skills, Availability, Portfolio & Visibility tests
  console.log('5. Testing profile, 6D skill matrix, portfolio CRUD, and visibility...');
  const myProfileRes = await request('/api/users/me', { cookie: freshCookie });
  assert.equal(myProfileRes.status, 200);
  assert.equal(myProfileRes.json.data.user.email, testUsers[0].email);

  const updateProfileRes = await request('/api/users/me', {
    method: 'PUT',
    cookie: freshCookie,
    body: {
      bio: 'Architecting GuildForge Phase 1',
      location: 'Bengaluru, India',
      specialization: 'Backend & Systems',
      experienceLevel: 'Advanced',
    },
  });
  assert.equal(updateProfileRes.status, 200);
  assert.equal(updateProfileRes.json.data.user.bio, 'Architecting GuildForge Phase 1');

  const protectedFieldRes = await request('/api/users/me', {
    method: 'PUT',
    cookie: freshCookie,
    body: { role: 'admin' },
  });
  assert.equal(protectedFieldRes.status, 403);

  const updateSkillsRes = await request('/api/users/me/skills', {
    method: 'PATCH',
    cookie: freshCookie,
    body: {
      skills: {
        frontend: 8,
        backend: 9,
        aiMl: 7,
        uiUx: 6,
        devOps: 8,
        vibeCoding: 9,
      },
      technologies: {
        backend: ['Node.js', 'Express', 'MongoDB'],
      },
    },
  });
  assert.equal(updateSkillsRes.status, 200);
  assert.equal(updateSkillsRes.json.data.user.skills.backend, 9);

  const invalidSkillRes = await request('/api/users/me/skills', {
    method: 'PATCH',
    cookie: freshCookie,
    body: { skills: { frontend: 11 } },
  });
  assert.equal(invalidSkillRes.status, 422);

  const availRes = await request('/api/users/me/availability', {
    method: 'PATCH',
    cookie: freshCookie,
    body: { availability: 'Open to Hackathons' },
  });
  assert.equal(availRes.status, 200);
  assert.equal(availRes.json.data.user.availability, 'Open to Hackathons');

  // Portfolio CRUD
  const addPortfolioRes = await request('/api/users/me/portfolio', {
    method: 'POST',
    cookie: freshCookie,
    body: {
      title: 'GuildForge API',
      description: 'Phase 1 Auth & Profile Engine',
      technologies: ['Node.js', 'Express', 'MongoDB'],
      githubUrl: 'https://github.com/example/guildforge-api',
      status: 'In Progress',
    },
  });
  assert.equal(addPortfolioRes.status, 201);
  const projectId = addPortfolioRes.json.data.project.id;
  assert.ok(projectId);

  const editPortfolioRes = await request(`/api/users/me/portfolio/${projectId}`, {
    method: 'PUT',
    cookie: freshCookie,
    body: { status: 'Completed' },
  });
  assert.equal(editPortfolioRes.status, 200);
  assert.equal(editPortfolioRes.json.data.project.status, 'Completed');

  // Public profile & visibility checks
  const publicRes = await request(`/api/users/${testUsers[0].username}`);
  assert.equal(publicRes.status, 200);
  assert.equal(publicRes.json.data.user.email, undefined);
  assert.equal(publicRes.json.data.user.skills.backend, 9);

  // Hide skills while keeping profile public
  await request('/api/users/me', {
    method: 'PUT',
    cookie: freshCookie,
    body: { profileVisibility: { isPublic: true, showSkills: false } },
  });
  const hiddenSkillsRes = await request(`/api/users/${testUsers[0].username}`, {
    cookie: user2Cookie,
  });
  assert.equal(hiddenSkillsRes.status, 200);
  assert.equal(hiddenSkillsRes.json.data.user.skills, undefined);

  // Set profile private
  await request('/api/users/me', {
    method: 'PUT',
    cookie: freshCookie,
    body: { profileVisibility: { isPublic: false, showSkills: false } },
  });

  const privateBlockedRes = await request(`/api/users/${testUsers[0].username}`, {
    cookie: user2Cookie,
  });
  assert.equal(privateBlockedRes.status, 403);

  const ownerPrivateRes = await request(`/api/users/${testUsers[0].username}`, {
    cookie: freshCookie,
  });
  assert.equal(ownerPrivateRes.status, 200);

  const deletePortfolioRes = await request(`/api/users/me/portfolio/${projectId}`, {
    method: 'DELETE',
    cookie: freshCookie,
  });
  assert.equal(deletePortfolioRes.status, 200);
  assert.equal(deletePortfolioRes.json.data.user.portfolio.length, 0);

  // 5. Security tests (missing/invalid/expired token, RBAC, 404, rate limiting)
  console.log('6. Testing JWT security, RBAC, 404 handling, and rate limiting...');
  const missingTokenRes = await request('/api/users/me');
  assert.equal(missingTokenRes.status, 401);

  const invalidTokenRes = await request('/api/users/me', {
    headers: { Authorization: 'Bearer invalid.jwt.token' },
  });
  assert.equal(invalidTokenRes.status, 401);

  const expiredToken = jwt.sign({ id: dbUser._id.toString(), role: 'user' }, env.jwtSecret, {
    expiresIn: -10,
  });
  const expiredTokenRes = await request('/api/users/me', {
    headers: { Authorization: `Bearer ${expiredToken}` },
  });
  assert.equal(expiredTokenRes.status, 401);

  const nonAdminRes = await request('/api/users/admin/overview', { cookie: freshCookie });
  assert.equal(nonAdminRes.status, 403);

  // Verify admin role works when promoted in DB
  await User.updateOne({ _id: dbUser._id }, { $set: { role: 'admin' } });
  const adminRes = await request('/api/users/admin/overview', { cookie: freshCookie });
  assert.equal(adminRes.status, 200);
  assert.ok(adminRes.json.data.totalUsers >= 2);

  const notFoundRes = await request(`/api/nonexistent-${crypto.randomBytes(4).toString('hex')}`);
  assert.equal(notFoundRes.status, 404);

  // Rate limiting on auth endpoint
  let hitRateLimit = false;
  for (let i = 0; i < env.authRateLimitMax + 5; i += 1) {
    const res = await request('/api/auth/login', {
      method: 'POST',
      body: { identifier: testUsers[0].email, password: 'WrongPassword1' },
    });
    if (res.status === 429) {
      hitRateLimit = true;
      assert.equal(res.json.success, false);
      break;
    }
  }
  assert.equal(hitRateLimit, true, 'Expected auth rate limiter to return 429');

  console.log('ALL PHASE 1 BACKEND TESTS PASSED!');
}

try {
  await runTests();
} finally {
  await User.deleteMany({ email: { $in: createdEmails } });
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
}
