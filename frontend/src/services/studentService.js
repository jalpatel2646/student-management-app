import { apiRequest, buildQuery } from './api';

export async function listStudents({ search, department, semester } = {}) {
  const query = buildQuery({ search, department, semester });
  const response = await apiRequest(`/students${query}`);

  return {
    students: response.data.students,
    count: response.meta?.count ?? response.data.students.length,
  };
}

export async function getStudentById(id) {
  const response = await apiRequest(`/students/${encodeURIComponent(id)}`);
  return response.data.student;
}

export async function createStudent(payload) {
  const response = await apiRequest('/students', {
    method: 'POST',
    body: payload,
  });

  return response.data.student;
}

export async function updateStudent(id, payload) {
  const response = await apiRequest(`/students/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
  });

  return response.data.student;
}

export async function deleteStudent(id) {
  const response = await apiRequest(`/students/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });

  return response.data.id;
}
