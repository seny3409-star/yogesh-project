import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from '../db/store.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/my', requireAuth, (req, res) => {
  const db = readDb();
  const userEmail = req.user.email.toLowerCase();
  const tickets = db.tickets
    .filter((t) => {
      const p = db.participants.find((pt) => pt.id === t.participantId);
      const b = db.bookings.find((bk) => bk.id === t.bookingId);
      return b?.userId === req.user.id || (p && p.email.toLowerCase() === userEmail);
    })
    .map((t) => ({
      ...t,
      event: db.events.find((e) => e.id === t.eventId) || null,
      participant: db.participants.find((p) => p.id === t.participantId) || null,
      booking: db.bookings.find((b) => b.id === t.bookingId) || null,
      attendance: db.attendance.find((a) => a.ticketId === t.id) || null,
    }));

  return res.json({ tickets });
});

router.get('/public/:ticketCode', (req, res) => {
  const db = readDb();
  const ticket = db.tickets.find(
    (t) => t.ticketCode.toLowerCase() === req.params.ticketCode.toLowerCase()
  );
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  return res.json({
    ticket: {
      ...ticket,
      event: db.events.find((e) => e.id === ticket.eventId) || null,
      participant: db.participants.find((p) => p.id === ticket.participantId) || null,
    },
  });
});

router.post('/validate', optionalAuth, (req, res) => {
  const { payload } = req.body || {};
  if (!payload || !String(payload).trim()) {
    return res.status(400).json({ status: 'invalid', message: 'QR payload or Ticket Code is required.' });
  }

  let targetCode = String(payload).trim();
  if (targetCode.startsWith('{')) {
    try {
      const parsed = JSON.parse(targetCode);
      if (parsed.ticketCode) targetCode = parsed.ticketCode;
    } catch {
      return res.status(400).json({ status: 'invalid', message: 'Malformed QR JSON payload.' });
    }
  }

  const db = readDb();
  const ticket = db.tickets.find(
    (t) => t.ticketCode.toLowerCase() === targetCode.toLowerCase()
  );
  if (!ticket) {
    return res.status(404).json({
      status: 'invalid',
      message: `Invalid ticket "${targetCode}". No confirmed ticket found.`,
    });
  }

  const participant = db.participants.find((p) => p.id === ticket.participantId);
  const event = db.events.find((e) => e.id === ticket.eventId);
  const existingAttendance = db.attendance.find((a) => a.ticketId === ticket.id);

  if (ticket.status === 'used' || existingAttendance) {
    return res.json({
      status: 'already_used',
      message: `Already checked in at ${existingAttendance?.checkedInAt || 'earlier'}. Duplicate entry blocked.`,
      ticket,
      participant,
      event,
      attendance: existingAttendance,
    });
  }

  const attendanceRecord = {
    id: `att-${uuidv4().slice(0, 8)}`,
    ticketId: ticket.id,
    eventId: ticket.eventId,
    participantId: ticket.participantId,
    scannedBy: req.user?.id || null,
    checkedInAt: new Date().toISOString(),
  };

  ticket.status = 'used';
  db.attendance.unshift(attendanceRecord);
  writeDb(db);

  return res.json({
    status: 'valid',
    message: `Valid ticket! ${participant?.name || 'Attendee'} checked in for ${event?.title || 'Event'}.`,
    ticket,
    participant,
    event,
    attendance: attendanceRecord,
  });
});

export default router;
