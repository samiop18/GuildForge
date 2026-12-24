import { apiRequest } from './api';

export const discoveryService = {
  async listDevelopers(filters = {}, { signal } = {}) {
    const params = new URLSearchParams();

    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'All') return;
      if (Array.isArray(value)) {
        if (key === 'universities') {
          value.forEach((item) => {
            if (item) params.append(key, String(item));
          });
          return;
        }
        if (value.length > 0) params.set(key, value.join(','));
        return;
      }
      params.set(key, String(value));
    });

    const queryString = params.toString();
    return apiRequest(`/api/discovery/developers${queryString ? `?${queryString}` : ''}`, {
      signal,
    });
  },

  async getDeveloperByUsername(username, { signal } = {}) {
    return apiRequest(`/api/discovery/developers/${encodeURIComponent(username)}`, { signal });
  },
};
