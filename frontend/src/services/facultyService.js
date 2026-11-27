import { apiRequest } from './api';

export async function listFaculty() {
  const response = await apiRequest('/faculty');
  return response.data.faculty;
}

export async function createFaculty(payload) {
  const response = await apiRequest('/faculty', { method: 'POST', body: payload });
  return response.data.faculty;
}

export async function updateFaculty(id, payload) {
  const response = await apiRequest(`/faculty/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return response.data.faculty;
}

export async function deleteFaculty(id) {
  await apiRequest(`/faculty/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
