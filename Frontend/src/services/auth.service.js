import { API_BASE_URL, apiRequest } from './api';

export const authService = {
  async register(payload) {
    return apiRequest('/api/auth/register', { method: 'POST', body: payload });
  },

  async login(payload) {
    return apiRequest('/api/auth/login', { method: 'POST', body: payload });
  },

  async logout() {
    return apiRequest('/api/auth/logout', { method: 'POST' });
  },

  async logoutAll() {
    return apiRequest('/api/auth/logout-all', { method: 'POST' });
  },

  async getMe() {
    return apiRequest('/api/auth/me');
  },

  async getSessions() {
    return apiRequest('/api/auth/sessions');
  },

  async revokeSession(sessionId) {
    return apiRequest(`/api/auth/sessions/${encodeURIComponent(sessionId)}`, {
      method: 'DELETE',
    });
  },

  async forgotPassword(email) {
    return apiRequest('/api/auth/forgot-password', { method: 'POST', body: { email } });
  },

  async resetPassword(payload) {
    return apiRequest('/api/auth/reset-password', { method: 'POST', body: payload });
  },

  getGitHubAuthUrl({ mode = 'login', redirect = '/dashboard' } = {}) {
    const params = new URLSearchParams({ mode, redirect });
    return `${API_BASE_URL}/api/auth/github?${params.toString()}`;
  },
};
