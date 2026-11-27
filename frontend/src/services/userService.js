import { apiRequest } from './api';

export async function listUsers() {
  const response = await apiRequest('/users');
  return response.data.users;
}

export async function createUser(payload) {
  const response = await apiRequest('/users', { method: 'POST', body: payload });
  return response.data.user;
}
