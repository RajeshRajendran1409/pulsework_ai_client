import { API_BASE, apiRequest } from './api';

export function getTasks(params = {}) {
  const query = new URLSearchParams();
  if (params.status && params.status !== 'All') query.set('status', params.status);
  if (params.priority && params.priority !== 'All') query.set('priority', params.priority);
  if (params.search && params.search.trim()) query.set('search', params.search.trim());
  const qs = query.toString();
  return apiRequest(`/tasks${qs ? `?${qs}` : ''}`);
}

export function getTaskById(id) {
  return apiRequest(`/tasks/${id}`);
}

export function createTask(payload) {
  return apiRequest('/tasks', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateTask(id, payload) {
  return apiRequest(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteTask(id) {
  return apiRequest(`/tasks/${id}`, {
    method: 'DELETE',
  });
}

export function uploadAttachment(taskId, file) {
  const formData = new FormData();
  formData.append('file', file);
  return apiRequest(`/tasks/${taskId}/attachments`, {
    method: 'POST',
    body: formData,
  });
}

export function removeAttachment(taskId, attachmentId) {
  return apiRequest(`/tasks/${taskId}/attachments/${attachmentId}`, {
    method: 'DELETE',
  });
}

export function getAttachmentFileUrl(taskId, attachmentId) {
  return `${API_BASE}/tasks/${taskId}/attachments/${attachmentId}/file`;
}

export function summariseTask(taskId) {
  return apiRequest(`/tasks/${taskId}/summarise`, {
    method: 'POST',
  });
}

export function askTaskDocuments(taskId, question) {
  return apiRequest(`/tasks/${taskId}/ask`, {
    method: 'POST',
    body: JSON.stringify({ question }),
  });
}

export function getActivities(limit = 25) {
  return apiRequest(`/activities?limit=${limit}`);
}

export function getAnalytics() {
  return apiRequest('/analytics');
}
