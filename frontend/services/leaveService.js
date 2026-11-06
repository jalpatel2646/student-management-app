import { apiRequest, buildQuery } from './api';

export async function listLeaves({ from, to, status, student } = {}) {
  const query = buildQuery({ from, to, status, student });
  const response = await apiRequest(`/leaves${query}`);

  return {
    leaves: response.data.leaves,
    count: response.meta?.count ?? response.data.leaves.length,
  };
}

export async function createLeave(payload) {
  const response = await apiRequest('/leaves', {
    method: 'POST',
    body: payload,
  });

  return response.data.leave;
}

export async function reviewLeave(id, status) {
  const response = await apiRequest(`/leaves/${id}`, {
    method: 'PATCH',
    body: { status },
  });

  return response.data.leave;
}
