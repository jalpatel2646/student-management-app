import { apiRequest } from './api';

export async function getDashboardStats() {
  const response = await apiRequest('/dashboard/stats');
  return response.data.stats;
}
