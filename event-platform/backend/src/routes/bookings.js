import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import QRCode from 'qrcode';
import { readDb, writeDb } from '../db/store.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.post('/', optionalAuth, async (req, res) => {
  const { eventId, name, email, phone, college, department, quantity = 1 } = req.body || {};
  if (!eventId || !name?.trim() || !email?.trim() || !phone?.trim() || !college?.trim()) {
    return res.status(400).json({ error: 'Event, name, email, phone, and college are required.' });
  }

  const db = readDb();
  const event = db.events.find((e) => e.id === eventId && e.isPublished);
  if (!event) return res.status(404).json({ error: 'Published event not found.' });

  const qty = Math.max(1, Math.min(10, Number(quantity) || 1));
  if (event.registeredCount + qty > event.capacity) {
    return res.status(409).json({ error: 'Not enough seats remaining for this event.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const duplicate = db.bookings.find((b) => {
    if (b.eventId !== eventId || b.status !== 'confirmed') return false;
    const p = db.participants.find((pt) => pt.id === b.participantId);
    return p && p.email.toLowerCase() === normalizedEmail;
  });
  if (duplicate) {
    return res.status(409).json({
      error: `Duplicate registration prevented: ${normalizedEmail} already has confirmed booking ${duplicate.bookingCode}.`,
    });
  }

  let participant = db.participants.find((p) => p.email.toLowerCase() === normalizedEmail);
  if (!participant) {
    participant = {
      id: `prt-${uuidv4().slice(0, 8)}`,
      userId: req.user?.id || null,
      name: name.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      college: college.trim(),
      department: department?.trim() || 'General',
      createdAt: new Date().toISOString(),
    };
    db.participants.push(participant);
  }

  const totalAmount = Number(event.price) * qty;
  const isFree = totalAmount === 0;
  const booking = {
    id: `bkg-${uuidv4().slice(0, 8)}`,
    bookingCode: `BKG-2026-${Math.floor(1000 + Math.random() * 9000)}`,
    eventId: event.id,
    participantId: participant.id,
    userId: req.user?.id || null,
    quantity: qty,
    totalAmount,
    status: isFree ? 'confirmed' : 'pending',
    createdAt: new Date().toISOString(),
  };
  db.bookings.unshift(booking);

  let ticket = null;
  if (isFree) {
    event.registeredCount += qty;
    const ticketCode = `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrPayload = JSON.stringify({ ticketCode, eventId: event.id, bookingCode: booking.bookingCode });
    const qrDataUrl = await QRCode.toDataURL(qrPayload);
    ticket = {
      id: `tkt-${uuidv4().slice(0, 8)}`,
      ticketCode,
      bookingId: booking.id,
      eventId: event.id,
      participantId: participant.id,
      qrPayload,
      qrDataUrl,
      status: 'valid',
      issuedAt: new Date().toISOString(),
    };
    db.tickets.unshift(ticket);
  }

  writeDb(db);
  return res.status(201).json({ booking, participant, event, ticket, requiresPayment: !isFree });
});

router.get('/my', requireAuth, (req, res) => {
  const db = readDb();
  const userEmail = req.user.email.toLowerCase();
  const myBookings = db.bookings
    .filter((b) => {
      if (b.userId === req.user.id) return true;
      const p = db.participants.find((pt) => pt.id === b.participantId);
      return p && p.email.toLowerCase() === userEmail;
    })
    .map((b) => ({
      ...b,
      event: db.events.find((e) => e.id === b.eventId) || null,
      participant: db.participants.find((p) => p.id === b.participantId) || null,
      ticket: db.tickets.find((t) => t.bookingId === b.id) || null,
      payment: db.payments.find((py) => py.bookingId === b.id) || null,
    }));

  return res.json({ bookings: myBookings });
});

router.get('/', requireAuth, requireRole('admin'), (_req, res) => {
  const db = readDb();
  const enriched = db.bookings.map((b) => ({
    ...b,
    eventTitle: db.events.find((e) => e.id === b.eventId)?.title || 'Unknown Event',
    participant: db.participants.find((p) => p.id === b.participantId) || null,
    ticket: db.tickets.find((t) => t.bookingId === b.id) || null,
    payment: db.payments.find((py) => py.bookingId === b.id) || null,
  }));
  return res.json({ bookings: enriched });
});

export default router;
