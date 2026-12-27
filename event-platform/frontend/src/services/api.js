const API_BASE = import.meta.env.VITE_API_URL || '';
const STORAGE_KEY = 'eventflow_standalone_db_v1';

function getToken() {
  return localStorage.getItem('eventflow_token') || '';
}

export function setToken(token) {
  if (token) localStorage.setItem('eventflow_token', token);
  else localStorage.removeItem('eventflow_token');
}

function getSeedDb() {
  return {
    users: [
      { id: 'usr-admin-1', name: 'Campus Admin', email: 'admin@campus.edu', role: 'admin', college: 'AtiTech Institute of Technology', phone: '+91 123456789' },
      { id: 'usr-student-1', name: 'Aarav Sharma', email: 'student@campus.edu', role: 'participant', college: 'AtiTech Institute of Technology', phone: '+91 9876543210' },
    ],
    events: [
      {
        id: 'evt-hack-2026',
        title: 'National Campus Hackathon 2026',
        description: '24-hour inter-college product & AI engineering sprint with industry mentors, cloud credits, and cash prizes.',
        category: 'Hackathon',
        eventDate: '2026-05-15',
        eventTime: '09:00 AM',
        venue: 'Main Innovation Auditorium, Block A',
        posterUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
        price: 299,
        capacity: 200,
        registeredCount: 2,
        isPublished: true,
      },
      {
        id: 'evt-cloud-bootcamp',
        title: 'Full-Stack & Cloud Deployment Bootcamp',
        description: 'Hands-on workshop covering React, Node.js REST APIs, Razorpay Test Mode payments, and QR ticket validation.',
        category: 'Workshop',
        eventDate: '2026-05-22',
        eventTime: '10:30 AM',
        venue: 'Seminar Hall 2, CS Block',
        posterUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
        price: 149,
        capacity: 120,
        registeredCount: 1,
        isPublished: true,
      },
      {
        id: 'evt-tech-summit',
        title: 'Annual Tech & Career Summit',
        description: 'Keynotes from engineering leaders on scalable systems, placements, and building production SaaS products.',
        category: 'Technical',
        eventDate: '2026-06-05',
        eventTime: '11:00 AM',
        venue: 'Central Convention Center',
        posterUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
        price: 0,
        capacity: 300,
        registeredCount: 1,
        isPublished: true,
      },
      {
        id: 'evt-cultural-night',
        title: 'Campus Cultural & Music Fest',
        description: 'Live band performances, dance showcases, and digital light shows with express QR gate check-in.',
        category: 'Cultural',
        eventDate: '2026-06-14',
        eventTime: '06:00 PM',
        venue: 'Open Air Amphitheatre',
        posterUrl: 'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
        price: 199,
        capacity: 400,
        registeredCount: 0,
        isPublished: true,
      },
    ],
    participants: [
      { id: 'prt-1', name: 'Aarav Sharma', email: 'student@campus.edu', phone: '+91 9876543210', college: 'AtiTech Institute of Technology', department: 'B.Tech CSE' },
      { id: 'prt-2', name: 'Priya Verma', email: 'priya.verma@campus.edu', phone: '+91 9811223344', college: 'National Engineering College', department: 'B.Tech IT' },
    ],
    bookings: [
      { id: 'bkg-1', bookingCode: 'BKG-2026-1001', eventId: 'evt-hack-2026', participantId: 'prt-1', quantity: 1, totalAmount: 299, status: 'confirmed', createdAt: '2026-04-05T10:15:00.000Z' },
      { id: 'bkg-2', bookingCode: 'BKG-2026-1002', eventId: 'evt-cloud-bootcamp', participantId: 'prt-2', quantity: 1, totalAmount: 149, status: 'confirmed', createdAt: '2026-04-06T12:30:00.000Z' },
      { id: 'bkg-3', bookingCode: 'BKG-2026-1003', eventId: 'evt-tech-summit', participantId: 'prt-1', quantity: 1, totalAmount: 0, status: 'confirmed', createdAt: '2026-04-07T09:00:00.000Z' },
    ],
    payments: [
      { id: 'pay-rec-1', bookingId: 'bkg-1', razorpayOrderId: 'order_test_1001', razorpayPaymentId: 'pay_test_1001', amount: 299, status: 'verified' },
      { id: 'pay-rec-2', bookingId: 'bkg-2', razorpayOrderId: 'order_test_1002', razorpayPaymentId: 'pay_test_1002', amount: 149, status: 'verified' },
    ],
    tickets: [
      { id: 'tkt-1', ticketCode: 'TKT-2026-8401', bookingId: 'bkg-1', eventId: 'evt-hack-2026', participantId: 'prt-1', qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8401', eventId: 'evt-hack-2026' }), status: 'used' },
      { id: 'tkt-2', ticketCode: 'TKT-2026-8402', bookingId: 'bkg-2', eventId: 'evt-cloud-bootcamp', participantId: 'prt-2', qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8402', eventId: 'evt-cloud-bootcamp' }), status: 'valid' },
      { id: 'tkt-3', ticketCode: 'TKT-2026-8403', bookingId: 'bkg-3', eventId: 'evt-tech-summit', participantId: 'prt-1', qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8403', eventId: 'evt-tech-summit' }), status: 'valid' },
    ],
    attendance: [
      { id: 'att-1', ticketId: 'tkt-1', eventId: 'evt-hack-2026', participantId: 'prt-1', checkedInAt: '2026-05-15T08:45:00.000Z' },
    ],
  };
}

function readLocalDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* ignore */ }
  const seed = getSeedDb();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
  return seed;
}

function writeLocalDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function currentLocalUser(db) {
  const token = getToken();
  if (!token) return null;
  return db.users.find((u) => `local-token-${u.id}` === token) || null;
}

async function request(path, options = {}) {
  const effectiveBase =
    API_BASE || (window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '');

  if (effectiveBase) {
    try {
      const token = getToken();
      const headers = {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      };
      const res = await fetch(`${effectiveBase}${path}`, { ...options, headers });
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
    } catch (err) {
      if (!(err instanceof TypeError)) throw err;
      // Fall through to standalone browser store when backend is offline
    }
  }

  return handleStandalone(path, options);
}

function handleStandalone(path, options) {
  const db = readLocalDb();
  const method = (options.method || 'GET').toUpperCase();
  const body = options.body ? JSON.parse(options.body) : {};
  const [cleanPath, qs] = path.split('?');
  const params = new URLSearchParams(qs || '');
  const user = currentLocalUser(db);

  if (cleanPath === '/auth/me') {
    if (!user) throw new Error('Not signed in');
    return { user };
  }
  if (cleanPath === '/auth/login' && method === 'POST') {
    const email = (body.email || '').trim().toLowerCase();
    const found = db.users.find((u) => u.email.toLowerCase() === email);
    if (!found) throw new Error('Invalid email or password.');
    return { token: `local-token-${found.id}`, user: found };
  }
  if (cleanPath === '/auth/register' && method === 'POST') {
    const newUser = {
      id: `usr-${Date.now().toString().slice(-6)}`,
      name: body.name,
      email: body.email.toLowerCase(),
      role: 'participant',
      college: body.college || '',
      phone: body.phone || '',
    };
    db.users.push(newUser);
    writeLocalDb(db);
    return { token: `local-token-${newUser.id}`, user: newUser };
  }
  if (cleanPath === '/events' && method === 'GET') {
    const includeUnpublished = params.get('includeUnpublished') === 'true';
    const cat = params.get('category') || 'All';
    const q = (params.get('search') || '').toLowerCase();
    const list = db.events.filter((e) => {
      if (!includeUnpublished && !e.isPublished) return false;
      if (cat !== 'All' && e.category.toLowerCase() !== cat.toLowerCase()) return false;
      if (q && !e.title.toLowerCase().includes(q) && !e.venue.toLowerCase().includes(q)) return false;
      return true;
    });
    return { events: list };
  }
  if (cleanPath === '/events' && method === 'POST') {
    const evt = {
      id: `evt-${Date.now().toString().slice(-6)}`,
      ...body,
      price: Number(body.price) || 0,
      capacity: Number(body.capacity) || 100,
      registeredCount: 0,
      isPublished: true,
      posterUrl: body.posterUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    };
    db.events.unshift(evt);
    writeLocalDb(db);
    return { event: evt };
  }
  if (cleanPath.startsWith('/events/') && cleanPath.endsWith('/publish') && method === 'PATCH') {
    const id = cleanPath.split('/')[2];
    const evt = db.events.find((e) => e.id === id);
    if (evt) evt.isPublished = Boolean(body.isPublished);
    writeLocalDb(db);
    return { event: evt };
  }
  if (cleanPath.startsWith('/events/') && method === 'DELETE') {
    const id = cleanPath.split('/')[2];
    db.events = db.events.filter((e) => e.id !== id);
    writeLocalDb(db);
    return { deleted: true };
  }
  if (cleanPath === '/bookings' && method === 'POST') {
    const evt = db.events.find((e) => e.id === body.eventId);
    if (!evt) throw new Error('Event not found');
    const qty = Number(body.quantity) || 1;
    let participant = db.participants.find((p) => p.email.toLowerCase() === body.email.toLowerCase());
    if (!participant) {
      participant = { id: `prt-${Date.now().toString().slice(-6)}`, ...body };
      db.participants.push(participant);
    }
    const totalAmount = evt.price * qty;
    const isFree = totalAmount === 0;
    const booking = {
      id: `bkg-${Date.now().toString().slice(-6)}`,
      bookingCode: `BKG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      eventId: evt.id,
      participantId: participant.id,
      quantity: qty,
      totalAmount,
      status: isFree ? 'confirmed' : 'pending',
      createdAt: new Date().toISOString(),
    };
    db.bookings.unshift(booking);
    let ticket = null;
    if (isFree) {
      evt.registeredCount += qty;
      const ticketCode = `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      ticket = {
        id: `tkt-${Date.now().toString().slice(-6)}`,
        ticketCode,
        bookingId: booking.id,
        eventId: evt.id,
        participantId: participant.id,
        qrPayload: JSON.stringify({ ticketCode, eventId: evt.id, bookingCode: booking.bookingCode }),
        status: 'valid',
      };
      db.tickets.unshift(ticket);
    }
    writeLocalDb(db);
    return { booking, participant, event: evt, ticket, requiresPayment: !isFree };
  }
  if (cleanPath === '/payments/create-order' && method === 'POST') {
    const booking = db.bookings.find((b) => b.id === body.bookingId);
    const orderId = `order_test_${Date.now()}`;
    db.payments.unshift({
      id: `pay-rec-${Date.now().toString().slice(-6)}`,
      bookingId: booking.id,
      razorpayOrderId: orderId,
      razorpayPaymentId: null,
      amount: booking.totalAmount,
      status: 'created',
    });
    writeLocalDb(db);
    return { orderId, amount: booking.totalAmount * 100, currency: 'INR', sandboxMode: true };
  }
  if (cleanPath === '/payments/verify' && method === 'POST') {
    const booking = db.bookings.find((b) => b.id === body.bookingId);
    const payment = db.payments.find((p) => p.bookingId === body.bookingId);
    if (body.simulateFailure) {
      booking.status = 'failed';
      if (payment) payment.status = 'failed';
      writeLocalDb(db);
      throw new Error('Payment failed in Razorpay Test Mode.');
    }
    booking.status = 'confirmed';
    if (payment) {
      payment.status = 'verified';
      payment.razorpayPaymentId = body.razorpay_payment_id;
    }
    const evt = db.events.find((e) => e.id === booking.eventId);
    if (evt) evt.registeredCount = Math.min(evt.capacity, evt.registeredCount + booking.quantity);
    const ticketCode = `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const ticket = {
      id: `tkt-${Date.now().toString().slice(-6)}`,
      ticketCode,
      bookingId: booking.id,
      eventId: booking.eventId,
      participantId: booking.participantId,
      qrPayload: JSON.stringify({ ticketCode, eventId: booking.eventId, bookingCode: booking.bookingCode }),
      status: 'valid',
    };
    db.tickets.unshift(ticket);
    writeLocalDb(db);
    return { verified: true, booking, payment, ticket };
  }
  if (cleanPath === '/tickets/my') {
    const email = user?.email?.toLowerCase();
    const tickets = db.tickets
      .filter((t) => {
        const p = db.participants.find((pt) => pt.id === t.participantId);
        return p && p.email.toLowerCase() === email;
      })
      .map((t) => ({
        ...t,
        event: db.events.find((e) => e.id === t.eventId),
        booking: db.bookings.find((b) => b.id === t.bookingId),
      }));
    return { tickets };
  }
  if (cleanPath === '/tickets/validate' && method === 'POST') {
    let code = String(body.payload || '').trim();
    if (code.startsWith('{')) {
      try { code = JSON.parse(code).ticketCode || code; } catch { /* ignore */ }
    }
    const ticket = db.tickets.find((t) => t.ticketCode.toLowerCase() === code.toLowerCase());
    if (!ticket) return { status: 'invalid', message: `Invalid ticket "${code}".` };
    const p = db.participants.find((pt) => pt.id === ticket.participantId);
    const evt = db.events.find((e) => e.id === ticket.eventId);
    if (ticket.status === 'used') {
      return { status: 'already_used', message: 'Ticket already checked in. Duplicate entry blocked.' };
    }
    ticket.status = 'used';
    db.attendance.unshift({ id: `att-${Date.now()}`, ticketId: ticket.id, eventId: ticket.eventId, participantId: ticket.participantId, checkedInAt: new Date().toISOString() });
    writeLocalDb(db);
    return { status: 'valid', message: `Valid ticket! ${p?.name || 'Attendee'} checked in for ${evt?.title || 'Event'}.` };
  }
  if (cleanPath === '/analytics/overview') {
    const totalRevenue = db.payments.filter((p) => p.status === 'verified').reduce((s, p) => s + Number(p.amount || 0), 0);
    const confirmedBookings = db.bookings.filter((b) => b.status === 'confirmed').length;
    const totalTicketsSold = db.bookings.filter((b) => b.status === 'confirmed').reduce((s, b) => s + (b.quantity || 1), 0);
    return {
      kpis: {
        totalEvents: db.events.length,
        totalRegistrations: db.bookings.length,
        totalTicketsSold,
        totalRevenue,
        pendingPayments: db.bookings.filter((b) => b.status === 'pending').length,
        confirmedBookings,
        totalCheckedIn: db.attendance.length,
        attendancePercentage: db.tickets.length ? Math.round((db.attendance.length / db.tickets.length) * 100) : 0,
      },
      eventPerformance: db.events.map((e) => ({
        eventId: e.id,
        revenue: db.bookings.filter((b) => b.eventId === e.id && b.status === 'confirmed').reduce((s, b) => s + Number(b.totalAmount || 0), 0),
        checkedInCount: db.attendance.filter((a) => a.eventId === e.id).length,
      })),
      recentRegistrations: db.bookings.map((b) => {
        const p = db.participants.find((pt) => pt.id === b.participantId);
        const e = db.events.find((ev) => ev.id === b.eventId);
        const t = db.tickets.find((tk) => tk.bookingId === b.id);
        return { bookingId: b.id, bookingCode: b.bookingCode, participantName: p?.name, email: p?.email, eventTitle: e?.title, totalAmount: b.totalAmount, status: b.status, ticketCode: t?.ticketCode || '—' };
      }),
    };
  }
  if (cleanPath === '/payments') {
    return {
      payments: db.payments.map((p) => {
        const b = db.bookings.find((bk) => bk.id === p.bookingId);
        const pt = b ? db.participants.find((x) => x.id === b.participantId) : null;
        const ev = b ? db.events.find((x) => x.id === b.eventId) : null;
        return { ...p, participantName: pt?.name || '—', eventTitle: ev?.title || '—' };
      }),
    };
  }
  if (cleanPath === '/analytics/export-csv') {
    return 'Booking Code,Event,Amount,Status\n' + db.bookings.map((b) => `${b.bookingCode},${b.eventId},${b.totalAmount},${b.status}`).join('\n');
  }
  return {};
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
