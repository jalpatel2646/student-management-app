import { apiRequest } from './api';

export async function listDepartments() {
  const response = await apiRequest('/departments');
  return response.data.departments;
}

export async function createDepartment(payload) {
  const response = await apiRequest('/departments', { method: 'POST', body: payload });
  return response.data.department;
}

export async function updateDepartment(id, payload) {
  const response = await apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return response.data.department;
}

export async function deleteDepartment(id) {
  await apiRequest(`/departments/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
