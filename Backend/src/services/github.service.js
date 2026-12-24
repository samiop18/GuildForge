import crypto from 'crypto';
import { env, isGitHubOAuthConfigured } from '../config/environment.js';
import { ApiError } from '../utils/ApiError.js';

let fetcher = (...args) => globalThis.fetch(...args);

export function setGitHubFetcher(customFetcher) {
  fetcher = customFetcher;
}

export function resetGitHubFetcher() {
  fetcher = (...args) => globalThis.fetch(...args);
}

export function generatePkcePair() {
  const codeVerifier = crypto.randomBytes(32).toString('base64url');
  const codeChallenge = crypto.createHash('sha256').update(codeVerifier).digest('base64url');
  return { codeVerifier, codeChallenge };
}

export function buildGitHubAuthorizeUrl({ state, codeChallenge }) {
  if (!isGitHubOAuthConfigured()) {
    throw new ApiError(503, 'GitHub OAuth is not configured on the server.');
  }

  const params = new URLSearchParams({
    client_id: env.githubClientId,
    redirect_uri: env.githubCallbackUrl,
    scope: 'read:user user:email',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  });

  return `https://github.com/login/oauth/authorize?${params.toString()}`;
}

async function parseGitHubResponse(res, fallbackMessage) {
  const remaining = res.headers?.get?.('x-ratelimit-remaining');
  if (res.status === 429 || (res.status === 403 && remaining === '0')) {
    throw new ApiError(429, 'GitHub API rate limit exceeded. Please try again later.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }

  if (!res.ok) {
    if (res.status === 401) {
      throw new ApiError(401, 'GitHub authorization expired or invalid. Please reconnect GitHub.');
    }
    throw new ApiError(502, data?.message || fallbackMessage);
  }

  return data;
}

export async function exchangeCodeForToken({ code, codeVerifier }) {
  if (!isGitHubOAuthConfigured()) {
    throw new ApiError(503, 'GitHub OAuth is not configured on the server.');
  }

  let res;
  try {
    res = await fetcher('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        client_id: env.githubClientId,
        client_secret: env.githubClientSecret,
        code,
        redirect_uri: env.githubCallbackUrl,
        code_verifier: codeVerifier,
      }),
    });
  } catch {
    throw new ApiError(502, 'Failed to reach GitHub OAuth token endpoint.');
  }

  const data = await parseGitHubResponse(res, 'Failed to exchange GitHub authorization code.');
  if (data?.error || !data?.access_token) {
    throw new ApiError(401, data?.error_description || 'Invalid or expired GitHub authorization code.');
  }

  return data.access_token;
}

export async function fetchGitHubUser(accessToken) {
  let res;
  try {
    res = await fetcher('https://api.github.com/user', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'GuildForge-App',
      },
    });
  } catch {
    throw new ApiError(502, 'Failed to reach GitHub user profile API.');
  }

  const user = await parseGitHubResponse(res, 'Unable to fetch GitHub user profile.');
  if (!user || !user.id || !user.login) {
    throw new ApiError(502, 'GitHub returned an incomplete user profile.');
  }
  return user;
}

export async function fetchGitHubEmails(accessToken) {
  let res;
  try {
    res = await fetcher('https://api.github.com/user/emails', {
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${accessToken}`,
        'User-Agent': 'GuildForge-App',
      },
    });
  } catch {
    throw new ApiError(502, 'Failed to reach GitHub user emails API.');
  }

  if (res.status === 403 || res.status === 404) {
    return [];
  }

  const emails = await parseGitHubResponse(res, 'Unable to fetch GitHub user emails.');
  return Array.isArray(emails) ? emails : [];
}

export async function fetchPublicRepositories({ accessToken, username, perPage = 12, page = 1 }) {
  const safePerPage = Math.min(30, Math.max(1, Number(perPage) || 12));
  const safePage = Math.max(1, Number(page) || 1);

  const endpoint = accessToken
    ? `https://api.github.com/user/repos?visibility=public&affiliation=owner&sort=updated&per_page=${safePerPage}&page=${safePage}`
    : `https://api.github.com/users/${encodeURIComponent(username)}/repos?type=owner&sort=updated&per_page=${safePerPage}&page=${safePage}`;

  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'GuildForge-App',
  };
  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let res;
  try {
    res = await fetcher(endpoint, { headers });
  } catch {
    throw new ApiError(502, 'Failed to reach GitHub repositories API.');
  }

  const repos = await parseGitHubResponse(res, 'Unable to fetch GitHub repositories.');
  if (!Array.isArray(repos)) return [];

  return repos
    .filter((repo) => !repo.private)
    .map((repo) => ({
      id: repo.id,
      name: repo.name,
      fullName: repo.full_name || repo.name,
      description: repo.description || '',
      language: repo.language || '',
      stars: repo.stargazers_count ?? 0,
      forks: repo.forks_count ?? 0,
      url: repo.html_url || '',
      updatedAt: repo.updated_at || repo.pushed_at || null,
    }));
}

export function buildGitHubSubdocument(ghUser, accessToken, existingConnectedAt = null) {
  const now = new Date();
  return {
    id: String(ghUser.id),
    username: ghUser.login,
    avatarUrl: ghUser.avatar_url || '',
    profileUrl: ghUser.html_url || `https://github.com/${ghUser.login}`,
    bio: ghUser.bio || '',
    publicRepos: ghUser.public_repos ?? 0,
    followers: ghUser.followers ?? 0,
    following: ghUser.following ?? 0,
    ...(accessToken ? { accessToken } : {}),
    connectedAt: existingConnectedAt || now,
    lastSyncedAt: now,
  };
}
