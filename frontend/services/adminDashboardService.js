import { apiRequest } from './api';

export async function getAdminDashboardStats() {
  const response = await apiRequest('/admin/dashboard/stats');
  return response.data.stats;
}
