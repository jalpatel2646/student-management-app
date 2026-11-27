import { apiRequest, buildQuery } from './api';

export async function listEvents({ from, to, category } = {}) {
  const query = buildQuery({ from, to, category });
  const response = await apiRequest(`/events${query}`);

  return {
    events: response.data.events,
    count: response.meta?.count ?? response.data.events.length,
  };
}

export async function createEvent(payload) {
  const response = await apiRequest('/events', {
    method: 'POST',
    body: payload,
  });

  return response.data.event;
}

export async function updateEvent(id, payload) {
  const response = await apiRequest(`/events/${id}`, {
    method: 'PATCH',
    body: payload,
  });

  return response.data.event;
}

export async function deleteEvent(id) {
  const response = await apiRequest(`/events/${id}`, {
    method: 'DELETE',
  });

  return response.data.id;
}
