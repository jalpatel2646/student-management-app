import { apiRequest, buildQuery } from './api';

export async function markAttendance({ course, date, records }) {
  const response = await apiRequest('/attendance', {
    method: 'POST',
    body: { course, date, records },
  });

  return {
    attendance: response.data?.attendance,
    absentAlertsSent: response.meta?.absentAlertsSent ?? 0,
  };
}

export async function listAttendance({ student, course, date } = {}) {
  const query = buildQuery({ student, course, date });
  const response = await apiRequest(`/attendance${query}`);

  return {
    attendance: response.data.attendance,
    count: response.meta?.count ?? response.data.attendance.length,
  };
}

export async function getAttendanceSummary(student) {
  const query = buildQuery({ student });
  const response = await apiRequest(`/attendance/summary${query}`);

  return response.data.summary;
}
