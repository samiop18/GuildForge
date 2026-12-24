import { apiRequest } from './api';

export const universityService = {
  async listUniversities(q = '', limit = 40) {
    const params = new URLSearchParams();
    if (q && q.trim()) params.set('q', q.trim());
    if (limit) params.set('limit', String(limit));
    const qs = params.toString();
    return apiRequest(`/api/universities${qs ? `?${qs}` : ''}`);
  },

  async createOrResolveUniversity(payload) {
    return apiRequest('/api/universities', { method: 'POST', body: payload });
  },
};
