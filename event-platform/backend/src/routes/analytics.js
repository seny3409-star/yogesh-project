import { Router } from 'express';
import { readDb } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/overview', requireAuth, requireRole('admin'), (_req, res) => {
  const db = readDb();

  const totalEvents = db.events.length;
  const totalRegistrations = db.bookings.length;
  const confirmedBookings = db.bookings.filter((b) => b.status === 'confirmed').length;
  const pendingPayments = db.bookings.filter((b) => b.status === 'pending').length;
  const totalTicketsSold = db.bookings
    .filter((b) => b.status === 'confirmed')
    .reduce((sum, b) => sum + (b.quantity || 1), 0);
  const totalRevenue = db.payments
    .filter((p) => p.status === 'verified')
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const totalCheckedIn = db.attendance.length;
  const attendancePercentage =
    db.tickets.length > 0 ? Math.round((totalCheckedIn / db.tickets.length) * 100) : 0;

  const eventPerformance = db.events.map((evt) => {
    const evtBookings = db.bookings.filter((b) => b.eventId === evt.id && b.status === 'confirmed');
    const evtTickets = db.tickets.filter((t) => t.eventId === evt.id);
    const evtCheckedIn = db.attendance.filter((a) => a.eventId === evt.id).length;
    const evtRevenue = evtBookings.reduce((sum, b) => sum + Number(b.totalAmount || 0), 0);
    return {
      eventId: evt.id,
      title: evt.title,
      category: evt.category,
      capacity: evt.capacity,
      registeredCount: evt.registeredCount,
      confirmedBookings: evtBookings.length,
      ticketsIssued: evtTickets.length,
      checkedInCount: evtCheckedIn,
      revenue: evtRevenue,
    };
  });

  const recentRegistrations = db.bookings.slice(0, 15).map((b) => {
    const participant = db.participants.find((p) => p.id === b.participantId);
    const event = db.events.find((e) => e.id === b.eventId);
    const ticket = db.tickets.find((t) => t.bookingId === b.id);
    return {
      bookingId: b.id,
      bookingCode: b.bookingCode,
      participantName: participant?.name || 'Unknown',
      email: participant?.email || '',
      phone: participant?.phone || '',
      college: participant?.college || '',
      eventTitle: event?.title || 'Unknown Event',
      quantity: b.quantity,
      totalAmount: b.totalAmount,
      status: b.status,
      ticketCode: ticket?.ticketCode || '—',
      ticketStatus: ticket?.status || '—',
      createdAt: b.createdAt,
    };
  });

  return res.json({
    kpis: {
      totalEvents,
      totalRegistrations,
      totalTicketsSold,
      totalRevenue,
      pendingPayments,
      confirmedBookings,
      totalCheckedIn,
      attendancePercentage,
    },
    eventPerformance,
    recentRegistrations,
    participants: db.participants,
    tickets: db.tickets,
  });
});

router.get('/export-csv', requireAuth, requireRole('admin'), (_req, res) => {
  const db = readDb();
  const headers = [
    'Booking Code',
    'Participant Name',
    'Email',
    'Phone',
    'College',
    'Department',
    'Event',
    'Quantity',
    'Amount (INR)',
    'Booking Status',
    'Ticket Code',
    'Attendance Status',
  ];

  const rows = db.bookings.map((b) => {
    const p = db.participants.find((pt) => pt.id === b.participantId);
    const e = db.events.find((ev) => ev.id === b.eventId);
    const t = db.tickets.find((tk) => tk.bookingId === b.id);
    return [
      b.bookingCode,
      p?.name || '',
      p?.email || '',
      p?.phone || '',
      p?.college || '',
      p?.department || '',
      e?.title || '',
      b.quantity,
      b.totalAmount,
      b.status,
      t?.ticketCode || '',
      t?.status === 'used' ? 'Checked In' : t ? 'Confirmed' : 'Pending',
    ];
  });

  const csv = [headers, ...rows]
    .map((row) => row.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="campus-events-report.csv"');
  return res.send(csv);
});

export default router;
