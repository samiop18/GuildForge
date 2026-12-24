export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000'
).replace(/\/+$/, '');

const AUTH_TOKEN_KEY = 'gf_session_token';

export function getStoredAuthToken() {
  if (typeof window === 'undefined') return '';
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setStoredAuthToken(token) {
  if (typeof window === 'undefined' || !token) return;
  try {
    window.localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Ignore storage quota / privacy mode errors; HttpOnly cookie remains primary
  }
}

export function clearStoredAuthToken() {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function consumeOAuthTokenFromHash() {
  if (typeof window === 'undefined' || !window.location.hash) return '';
  const rawHash = window.location.hash.replace(/^#/, '');
  const hashParams = new URLSearchParams(rawHash);
  const token = hashParams.get('gf_token');
  if (!token) return '';

  setStoredAuthToken(token);
  hashParams.delete('gf_token');
  const nextHash = hashParams.toString();
  const cleanUrl = `${window.location.pathname}${window.location.search}${nextHash ? `#${nextHash}` : ''}`;
  window.history.replaceState(null, '', cleanUrl);
  return token;
}

export class ApiClientError extends Error {
  constructor(message, status = 500, errors = []) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = Array.isArray(errors) ? errors : [];
  }
}

export async function apiRequest(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
  const reqHeaders = { ...headers };

  const storedToken = getStoredAuthToken();
  if (storedToken && !reqHeaders.Authorization) {
    reqHeaders.Authorization = `Bearer ${storedToken}`;
  }

  if (body !== undefined && !reqHeaders['Content-Type']) {
    reqHeaders['Content-Type'] = 'application/json';
  }

  let res;
  try {
    res = await fetch(url, {
      method,
      credentials: 'include',
      headers: reqHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') throw err;
    throw new ApiClientError('Unable to reach GuildForge server. Please verify backend is running.', 0);
  }

  let payload = null;
  try {
    payload = await res.json();
  } catch {
    payload = null;
  }

  if (!res.ok || payload?.success === false) {
    if (
      res.status === 401 &&
      typeof window !== 'undefined' &&
      !path.startsWith('/api/auth/login') &&
      !path.startsWith('/api/auth/register') &&
      !path.startsWith('/api/auth/me')
    ) {
      clearStoredAuthToken();
      window.dispatchEvent(
        new CustomEvent('gf:auth-expired', {
          detail: { message: payload?.message || 'Your session expired.' },
        })
      );
    }

    throw new ApiClientError(
      payload?.message || `Request failed (${res.status})`,
      res.status,
      payload?.errors || []
    );
  }

  return payload;
}
