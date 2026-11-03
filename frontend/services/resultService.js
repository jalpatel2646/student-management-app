import { apiRequest, buildQuery } from './api';

export async function recordResult(payload) {
  const response = await apiRequest('/results', { method: 'POST', body: payload });
  return response.data.result;
}

export async function listResults({ student, course } = {}) {
  const query = buildQuery({ student, course });
  const response = await apiRequest(`/results${query}`);
  return {
    results: response.data.results,
    count: response.meta?.count ?? response.data.results.length,
  };
}

export async function getTranscript(student) {
  const query = buildQuery({ student });
  const response = await apiRequest(`/results/transcript${query}`);
  return response.data.transcript;
}

export async function deleteResult(id) {
  await apiRequest(`/results/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
