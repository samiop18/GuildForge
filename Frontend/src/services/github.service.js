import { apiRequest } from './api';

export const githubService = {
  async getProfile() {
    return apiRequest('/api/github/profile');
  },

  async getRepositories({ page = 1, limit = 12 } = {}) {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    return apiRequest(`/api/github/repositories?${params.toString()}`);
  },

  async syncProfile(overwriteProfile = false) {
    return apiRequest('/api/github/sync', {
      method: 'POST',
      body: { overwriteProfile },
    });
  },

  async disconnect() {
    return apiRequest('/api/github/disconnect', { method: 'DELETE' });
  },
};
