import { apiRequest } from './api';

export const squadService = {
  async createSquad(payload) {
    return apiRequest('/api/squads', { method: 'POST', body: payload });
  },

  async listAccessibleSquads() {
    return apiRequest('/api/squads');
  },

  async discoverSquads(filters = {}, { signal } = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value === undefined || value === null || value === '' || value === 'All') return;
      if (Array.isArray(value)) {
        if (value.length > 0) params.set(key, value.join(','));
        return;
      }
      params.set(key, String(value));
    });
    const qs = params.toString();
    return apiRequest(`/api/squads/discover${qs ? `?${qs}` : ''}`, { signal });
  },

  async getMySquads(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return apiRequest(`/api/squads/my-squads${qs ? `?${qs}` : ''}`);
  },

  async getSquadById(squadId) {
    return apiRequest(`/api/squads/${squadId}`);
  },

  async updateSquad(squadId, payload) {
    return apiRequest(`/api/squads/${squadId}`, { method: 'PUT', body: payload });
  },

  async deleteSquad(squadId) {
    return apiRequest(`/api/squads/${squadId}`, { method: 'DELETE' });
  },

  async getMyJoinRequests() {
    return apiRequest('/api/squads/my-join-requests');
  },

  async getIncomingLeaderJoinRequests() {
    return apiRequest('/api/squads/incoming-join-requests');
  },

  async getMyInvitations() {
    return apiRequest('/api/squads/my-invitations');
  },

  async submitJoinRequest(squadId, payload) {
    return apiRequest(`/api/squads/${squadId}/join-requests`, { method: 'POST', body: payload });
  },

  async getSquadJoinRequests(squadId) {
    return apiRequest(`/api/squads/${squadId}/join-requests`);
  },

  async acceptJoinRequest(squadId, requestId, assignedRole) {
    return apiRequest(`/api/squads/${squadId}/join-requests/${requestId}/accept`, {
      method: 'PATCH',
      body: assignedRole ? { assignedRole } : {},
    });
  },

  async rejectJoinRequest(squadId, requestId) {
    return apiRequest(`/api/squads/${squadId}/join-requests/${requestId}/reject`, {
      method: 'PATCH',
    });
  },

  async cancelJoinRequest(squadId, requestId) {
    return apiRequest(`/api/squads/${squadId}/join-requests/${requestId}`, {
      method: 'DELETE',
    });
  },

  async inviteDeveloper(squadId, payload) {
    return apiRequest(`/api/squads/${squadId}/invitations`, { method: 'POST', body: payload });
  },

  async getSquadInvitations(squadId) {
    return apiRequest(`/api/squads/${squadId}/invitations`);
  },

  async acceptInvitation(invitationId) {
    return apiRequest(`/api/invitations/${invitationId}/accept`, { method: 'PATCH' });
  },

  async rejectInvitation(invitationId) {
    return apiRequest(`/api/invitations/${invitationId}/reject`, { method: 'PATCH' });
  },

  async getSquadMembers(squadId) {
    return apiRequest(`/api/squads/${squadId}/members`);
  },

  async removeMember(squadId, userId) {
    return apiRequest(`/api/squads/${squadId}/members/${userId}`, { method: 'DELETE' });
  },

  async updateMemberRole(squadId, userId, payload) {
    return apiRequest(`/api/squads/${squadId}/members/${userId}/role`, {
      method: 'PATCH',
      body: payload,
    });
  },

  async leaveSquad(squadId, nextLeaderId) {
    return apiRequest(`/api/squads/${squadId}/leave`, {
      method: 'POST',
      body: nextLeaderId ? { nextLeaderId } : {},
    });
  },
};
