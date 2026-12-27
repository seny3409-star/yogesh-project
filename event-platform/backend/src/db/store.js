import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';
import { ENV, isSupabaseConfigured } from '../config/env.js';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const supabase = isSupabaseConfigured
  ? createClient(ENV.SUPABASE_URL, ENV.SUPABASE_SERVICE_ROLE_KEY)
  : null;

function createSeedData() {
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const studentHash = bcrypt.hashSync('Student@123', 10);

  return {
    users: [
      {
        id: 'usr-admin-1',
        name: 'Campus Admin',
        email: 'admin@campus.edu',
        passwordHash: adminHash,
        role: 'admin',
        college: 'AtiTech Institute of Technology',
        phone: '+91 123456789',
        createdAt: '2026-04-01T09:00:00.000Z',
      },
      {
        id: 'usr-student-1',
        name: 'Aarav Sharma',
        email: 'student@campus.edu',
        passwordHash: studentHash,
        role: 'participant',
        college: 'AtiTech Institute of Technology',
        phone: '+91 9876543210',
        createdAt: '2026-04-01T10:00:00.000Z',
      },
    ],
    events: [
      {
        id: 'evt-hack-2026',
        title: 'National Campus Hackathon 2026',
        description:
          '24-hour inter-college product & AI engineering sprint with industry mentors, cloud credits, and cash prizes.',
        category: 'Hackathon',
        eventDate: '2026-05-15',
        eventTime: '09:00 AM',
        venue: 'Main Innovation Auditorium, Block A',
        posterUrl:
          'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=900&q=80',
        price: 299,
        capacity: 200,
        registeredCount: 2,
        isPublished: true,
        createdAt: '2026-04-01T09:30:00.000Z',
      },
      {
        id: 'evt-cloud-bootcamp',
        title: 'Full-Stack & Cloud Deployment Bootcamp',
        description:
          'Hands-on workshop covering React, Node.js REST APIs, Razorpay Test Mode payments, and QR ticket validation.',
        category: 'Workshop',
        eventDate: '2026-05-22',
        eventTime: '10:30 AM',
        venue: 'Seminar Hall 2, CS Block',
        posterUrl:
          'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=900&q=80',
        price: 149,
        capacity: 120,
        registeredCount: 1,
        isPublished: true,
        createdAt: '2026-04-02T11:00:00.000Z',
      },
      {
        id: 'evt-tech-summit',
        title: 'Annual Tech & Career Summit',
        description:
          'Keynotes from engineering leaders on scalable systems, placements, and building production SaaS products.',
        category: 'Technical',
        eventDate: '2026-06-05',
        eventTime: '11:00 AM',
        venue: 'Central Convention Center',
        posterUrl:
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
        price: 0,
        capacity: 300,
        registeredCount: 1,
        isPublished: true,
        createdAt: '2026-04-03T12:00:00.000Z',
      },
      {
        id: 'evt-cultural-night',
        title: 'Campus Cultural & Music Fest',
        description:
          'Live band performances, dance showcases, and digital light shows with express QR gate check-in.',
        category: 'Cultural',
        eventDate: '2026-06-14',
        eventTime: '06:00 PM',
        venue: 'Open Air Amphitheatre',
        posterUrl:
          'https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=900&q=80',
        price: 199,
        capacity: 400,
        registeredCount: 0,
        isPublished: true,
        createdAt: '2026-04-04T14:00:00.000Z',
      },
    ],
    participants: [
      {
        id: 'prt-1',
        userId: 'usr-student-1',
        name: 'Aarav Sharma',
        email: 'student@campus.edu',
        phone: '+91 9876543210',
        college: 'AtiTech Institute of Technology',
        department: 'B.Tech CSE',
        createdAt: '2026-04-05T10:15:00.000Z',
      },
      {
        id: 'prt-2',
        userId: null,
        name: 'Priya Verma',
        email: 'priya.verma@campus.edu',
        phone: '+91 9811223344',
        college: 'National Engineering College',
        department: 'B.Tech IT',
        createdAt: '2026-04-06T12:30:00.000Z',
      },
    ],
    bookings: [
      {
        id: 'bkg-1',
        bookingCode: 'BKG-2026-1001',
        eventId: 'evt-hack-2026',
        participantId: 'prt-1',
        userId: 'usr-student-1',
        quantity: 1,
        totalAmount: 299,
        status: 'confirmed',
        createdAt: '2026-04-05T10:15:00.000Z',
      },
      {
        id: 'bkg-2',
        bookingCode: 'BKG-2026-1002',
        eventId: 'evt-cloud-bootcamp',
        participantId: 'prt-2',
        userId: null,
        quantity: 1,
        totalAmount: 149,
        status: 'confirmed',
        createdAt: '2026-04-06T12:30:00.000Z',
      },
      {
        id: 'bkg-3',
        bookingCode: 'BKG-2026-1003',
        eventId: 'evt-tech-summit',
        participantId: 'prt-1',
        userId: 'usr-student-1',
        quantity: 1,
        totalAmount: 0,
        status: 'confirmed',
        createdAt: '2026-04-07T09:00:00.000Z',
      },
      {
        id: 'bkg-4',
        bookingCode: 'BKG-2026-1004',
        eventId: 'evt-hack-2026',
        participantId: 'prt-2',
        userId: null,
        quantity: 1,
        totalAmount: 299,
        status: 'pending',
        createdAt: '2026-04-08T15:20:00.000Z',
      },
    ],
    payments: [
      {
        id: 'pay-rec-1',
        bookingId: 'bkg-1',
        razorpayOrderId: 'order_test_1001',
        razorpayPaymentId: 'pay_test_1001',
        razorpaySignature: 'verified_hmac_test',
        amount: 299,
        currency: 'INR',
        mode: 'razorpay_test',
        status: 'verified',
        createdAt: '2026-04-05T10:16:00.000Z',
      },
      {
        id: 'pay-rec-2',
        bookingId: 'bkg-2',
        razorpayOrderId: 'order_test_1002',
        razorpayPaymentId: 'pay_test_1002',
        razorpaySignature: 'verified_hmac_test',
        amount: 149,
        currency: 'INR',
        mode: 'razorpay_test',
        status: 'verified',
        createdAt: '2026-04-06T12:31:00.000Z',
      },
      {
        id: 'pay-rec-3',
        bookingId: 'bkg-4',
        razorpayOrderId: 'order_test_1004',
        razorpayPaymentId: null,
        razorpaySignature: null,
        amount: 299,
        currency: 'INR',
        mode: 'razorpay_test',
        status: 'created',
        createdAt: '2026-04-08T15:20:00.000Z',
      },
    ],
    tickets: [
      {
        id: 'tkt-1',
        ticketCode: 'TKT-2026-8401',
        bookingId: 'bkg-1',
        eventId: 'evt-hack-2026',
        participantId: 'prt-1',
        qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8401', eventId: 'evt-hack-2026' }),
        status: 'used',
        issuedAt: '2026-04-05T10:16:00.000Z',
      },
      {
        id: 'tkt-2',
        ticketCode: 'TKT-2026-8402',
        bookingId: 'bkg-2',
        eventId: 'evt-cloud-bootcamp',
        participantId: 'prt-2',
        qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8402', eventId: 'evt-cloud-bootcamp' }),
        status: 'valid',
        issuedAt: '2026-04-06T12:31:00.000Z',
      },
      {
        id: 'tkt-3',
        ticketCode: 'TKT-2026-8403',
        bookingId: 'bkg-3',
        eventId: 'evt-tech-summit',
        participantId: 'prt-1',
        qrPayload: JSON.stringify({ ticketCode: 'TKT-2026-8403', eventId: 'evt-tech-summit' }),
        status: 'valid',
        issuedAt: '2026-04-07T09:00:00.000Z',
      },
    ],
    attendance: [
      {
        id: 'att-1',
        ticketId: 'tkt-1',
        eventId: 'evt-hack-2026',
        participantId: 'prt-1',
        scannedBy: 'usr-admin-1',
        checkedInAt: '2026-05-15T08:45:00.000Z',
      },
    ],
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = createSeedData();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf8');
    return seed;
  }
  const raw = fs.readFileSync(DB_FILE, 'utf8');
  return JSON.parse(raw);
}

export function writeDb(data) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8');
}
