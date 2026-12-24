const envApiBase = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const isHostedOrigin =
  typeof window !== 'undefined' &&
  window.location.hostname !== 'localhost' &&
  window.location.hostname !== '127.0.0.1';

// In hosted production (e.g. Vercel), route through same-origin /api proxy so cookies stay first-party
export const API_BASE_URL = isHostedOrigin ? '' : envApiBase || 'http://localhost:3000';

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
