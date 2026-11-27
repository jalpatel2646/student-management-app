import { apiRequest, buildQuery } from './api';

export async function listEnrollments({ student, course, faculty, status } = {}) {
  const query = buildQuery({ student, course, faculty, status });
  const response = await apiRequest(`/enrollments${query}`);
  return {
    enrollments: response.data.enrollments,
    count: response.meta?.count ?? response.data.enrollments.length,
  };
}

export async function createEnrollment(payload) {
  const response = await apiRequest('/enrollments', { method: 'POST', body: payload });
  return response.data.enrollment;
}

export async function updateEnrollment(id, payload) {
  const response = await apiRequest(`/enrollments/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return response.data.enrollment;
}

export async function deleteEnrollment(id) {
  await apiRequest(`/enrollments/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
