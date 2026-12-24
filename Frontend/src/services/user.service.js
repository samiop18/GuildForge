import { apiRequest } from './api';

export const userService = {
  async getMyProfile() {
    return apiRequest('/api/users/me');
  },

  async updateMyProfile(payload) {
    return apiRequest('/api/users/me', { method: 'PUT', body: payload });
  },

  async updateMySkills(payload) {
    return apiRequest('/api/users/me/skills', { method: 'PATCH', body: payload });
  },

  async updateMyAvailability(payload) {
    return apiRequest('/api/users/me/availability', { method: 'PATCH', body: payload });
  },

  async addPortfolioProject(payload) {
    return apiRequest('/api/users/me/portfolio', { method: 'POST', body: payload });
  },

  async updatePortfolioProject(projectId, payload) {
    return apiRequest(`/api/users/me/portfolio/${projectId}`, { method: 'PUT', body: payload });
  },

  async deletePortfolioProject(projectId) {
    return apiRequest(`/api/users/me/portfolio/${projectId}`, { method: 'DELETE' });
  },

  async getPublicProfile(username) {
    return apiRequest(`/api/users/${encodeURIComponent(username)}`);
  },
};
