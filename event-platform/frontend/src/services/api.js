const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function getToken() {
  return localStorage.getItem('eventflow_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('eventflow_token', token);
  else localStorage.removeItem('eventflow_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
  const contentType = res.headers.get('content-type') || '';

  if (contentType.includes('text/csv')) {
    if (!res.ok) throw new Error('Failed to export CSV');
    return res.text();
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  health: () => request('/health'),
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),

  getEvents: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },
  createEvent: (body) => request('/events', { method: 'POST', body: JSON.stringify(body) }),
  updateEvent: (id, body) => request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  togglePublish: (id, isPublished) =>
    request(`/events/${id}/publish`, { method: 'PATCH', body: JSON.stringify({ isPublished }) }),
  deleteEvent: (id) => request(`/events/${id}`, { method: 'DELETE' }),

  createBooking: (body) => request('/bookings', { method: 'POST', body: JSON.stringify(body) }),
  getMyBookings: () => request('/bookings/my'),
  getAllBookings: () => request('/bookings'),

  createPaymentOrder: (bookingId) =>
    request('/payments/create-order', { method: 'POST', body: JSON.stringify({ bookingId }) }),
  verifyPayment: (body) =>
    request('/payments/verify', { method: 'POST', body: JSON.stringify(body) }),
  getPayments: () => request('/payments'),

  getMyTickets: () => request('/tickets/my'),
  validateTicket: (payload) =>
    request('/tickets/validate', { method: 'POST', body: JSON.stringify({ payload }) }),

  getAnalyticsOverview: () => request('/analytics/overview'),
  exportCsv: () => request('/analytics/export-csv'),
};
