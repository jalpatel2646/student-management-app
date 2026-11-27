import { apiRequest } from './api';

export async function listCourses() {
  const response = await apiRequest('/courses');
  return response.data.courses;
}

export async function createCourse(payload) {
  const response = await apiRequest('/courses', { method: 'POST', body: payload });
  return response.data.course;
}

export async function updateCourse(id, payload) {
  const response = await apiRequest(`/courses/${encodeURIComponent(id)}`, { method: 'PATCH', body: payload });
  return response.data.course;
}

export async function deleteCourse(id) {
  await apiRequest(`/courses/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
