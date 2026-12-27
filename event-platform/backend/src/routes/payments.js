import crypto from 'crypto';
import { Router } from 'express';
import Razorpay from 'razorpay';
import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { ENV, isRazorpayConfigured } from '../config/env.js';
import { readDb, writeDb } from '../db/store.js';
import { requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

const razorpayClient = isRazorpayConfigured
  ? new Razorpay({ key_id: ENV.RAZORPAY_KEY_ID, key_secret: ENV.RAZORPAY_KEY_SECRET })
  : null;

router.post('/create-order', async (req, res) => {
  const { bookingId } = req.body || {};
  if (!bookingId) return res.status(400).json({ error: 'bookingId is required.' });

  const db = readDb();
  const booking = db.bookings.find((b) => b.id === bookingId);
  if (!booking) return res.status(404).json({ error: 'Booking not found.' });
  if (booking.status === 'confirmed') {
    return res.status(400).json({ error: 'Booking is already confirmed.' });
  }

  const amountPaise = Math.round(Number(booking.totalAmount) * 100);
  let orderId = `order_test_${Date.now()}`;
  let mode = 'razorpay_test_sandbox';

  if (razorpayClient) {
    const order = await razorpayClient.orders.create({
      amount: amountPaise,
      currency: 'INR',
      receipt: booking.bookingCode,
    });
    orderId = order.id;
    mode = 'razorpay_test';
  }

  const payment = {
    id: `pay-rec-${uuidv4().slice(0, 8)}`,
    bookingId: booking.id,
    razorpayOrderId: orderId,
    razorpayPaymentId: null,
    razorpaySignature: null,
    amount: booking.totalAmount,
    currency: 'INR',
    mode,
    status: 'created',
    createdAt: new Date().toISOString(),
  };

  db.payments.unshift(payment);
  writeDb(db);

  return res.json({
    orderId,
    amount: amountPaise,
    currency: 'INR',
    keyId: ENV.RAZORPAY_KEY_ID || null,
    sandboxMode: !isRazorpayConfigured,
    paymentRecordId: payment.id,
  });
});

router.post('/verify', async (req, res) => {
  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature, simulateFailure } =
    req.body || {};

  if (!bookingId || !razorpay_order_id) {
    return res.status(400).json({ error: 'bookingId and razorpay_order_id are required.' });
  }

  const db = readDb();
  const booking = db.bookings.find((b) => b.id === bookingId);
  const payment = db.payments.find(
    (p) => p.bookingId === bookingId && p.razorpayOrderId === razorpay_order_id
  );
  if (!booking || !payment) {
    return res.status(404).json({ error: 'Booking or payment order not found.' });
  }

  if (simulateFailure) {
    booking.status = 'failed';
    payment.status = 'failed';
    writeDb(db);
    return res.status(400).json({ error: 'Payment failed in Razorpay Test Mode.' });
  }

  if (isRazorpayConfigured) {
    const expectedSignature = crypto
      .createHmac('sha256', ENV.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      payment.status = 'failed';
      booking.status = 'failed';
      writeDb(db);
      return res.status(400).json({ error: 'Invalid Razorpay payment signature.' });
    }
  }

  payment.razorpayPaymentId = razorpay_payment_id || `pay_test_${Date.now().toString().slice(-8)}`;
  payment.razorpaySignature = razorpay_signature || 'verified_test_sandbox_signature';
  payment.status = 'verified';
  booking.status = 'confirmed';

  const event = db.events.find((e) => e.id === booking.eventId);
  if (event) {
    event.registeredCount = Math.min(event.capacity, event.registeredCount + booking.quantity);
  }

  let ticket = db.tickets.find((t) => t.bookingId === booking.id);
  if (!ticket) {
    const ticketCode = `TKT-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const qrPayload = JSON.stringify({
      ticketCode,
      eventId: booking.eventId,
      bookingCode: booking.bookingCode,
    });
    const qrDataUrl = await QRCode.toDataURL(qrPayload);
    ticket = {
      id: `tkt-${uuidv4().slice(0, 8)}`,
      ticketCode,
      bookingId: booking.id,
      eventId: booking.eventId,
      participantId: booking.participantId,
      qrPayload,
      qrDataUrl,
      status: 'valid',
      issuedAt: new Date().toISOString(),
    };
    db.tickets.unshift(ticket);
  }

  writeDb(db);
  return res.json({ verified: true, booking, payment, ticket });
});

router.get('/', requireAuth, requireRole('admin'), (_req, res) => {
  const db = readDb();
  const list = db.payments.map((p) => {
    const booking = db.bookings.find((b) => b.id === p.bookingId);
    const participant = booking
      ? db.participants.find((pt) => pt.id === booking.participantId)
      : null;
    const event = booking ? db.events.find((e) => e.id === booking.eventId) : null;
    return {
      ...p,
      bookingCode: booking?.bookingCode || '—',
      participantName: participant?.name || '—',
      eventTitle: event?.title || '—',
    };
  });
  return res.json({ payments: list });
});

export default router;
