import { apiRequest } from './api';

export async function login({ email, password }) {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  });

  return response.data;
}

export async function register({ name, email, password }) {
  const response = await apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    auth: false,
  });

  return response.data;
}

export async function getCurrentUser() {
  const response = await apiRequest('/auth/me');
  return response.data;
}

export async function updateProfile({ name, email, avatar }) {
  const response = await apiRequest('/auth/profile', {
    method: 'PATCH',
    body: { name, email, avatar },
  });
  return response.data.user;
}
