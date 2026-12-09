import { apiRequest } from './api';

export function getAdminUsers(params = {}) {
  const query = new URLSearchParams();
  if (params.page) query.set('page', String(params.page));
  if (params.limit) query.set('limit', String(params.limit));
  if (params.search && params.search.trim()) query.set('search', params.search.trim());
  const qs = query.toString();
  return apiRequest(`/admin/users${qs ? `?${qs}` : ''}`);
}

export function updateUserRole(userId, role) {
  return apiRequest(`/admin/users/${userId}/role`, {
    method: 'PATCH',
    body: JSON.stringify({ role }),
  });
}
