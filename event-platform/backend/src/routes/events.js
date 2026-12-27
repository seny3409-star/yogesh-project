import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { readDb, writeDb } from '../db/store.js';
import { optionalAuth, requireAuth, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', optionalAuth, (req, res) => {
  const db = readDb();
  const { category, search, includeUnpublished } = req.query;
  const isAdmin = req.user?.role === 'admin';

  let list = db.events.filter((e) => (isAdmin && includeUnpublished === 'true' ? true : e.isPublished));

  if (category && category !== 'All') {
    list = list.filter((e) => e.category.toLowerCase() === String(category).toLowerCase());
  }
  if (search) {
    const q = String(search).toLowerCase();
    list = list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.venue.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q)
    );
  }

  return res.json({ events: list });
});

router.get('/:id', (req, res) => {
  const db = readDb();
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  return res.json({ event });
});

router.post('/', requireAuth, requireRole('admin'), (req, res) => {
  const { title, description, category, eventDate, eventTime, venue, posterUrl, price, capacity, isPublished } =
    req.body || {};

  if (!title?.trim() || !eventDate || !venue?.trim() || !capacity) {
    return res.status(400).json({ error: 'Title, date, venue, and capacity are required.' });
  }

  const db = readDb();
  const event = {
    id: `evt-${uuidv4().slice(0, 8)}`,
    title: title.trim(),
    description: description?.trim() || 'Campus event managed via EventFlow.',
    category: category?.trim() || 'Technical',
    eventDate,
    eventTime: eventTime?.trim() || '10:00 AM',
    venue: venue.trim(),
    posterUrl:
      posterUrl?.trim() ||
      'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=900&q=80',
    price: Math.max(0, Number(price) || 0),
    capacity: Math.max(1, Number(capacity) || 100),
    registeredCount: 0,
    isPublished: isPublished !== false,
    createdAt: new Date().toISOString(),
  };

  db.events.unshift(event);
  writeDb(db);
  return res.status(201).json({ event });
});

router.put('/:id', requireAuth, requireRole('admin'), (req, res) => {
  const db = readDb();
  const idx = db.events.findIndex((e) => e.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Event not found' });

  const updated = {
    ...db.events[idx],
    ...req.body,
    id: db.events[idx].id,
    price: req.body.price !== undefined ? Math.max(0, Number(req.body.price)) : db.events[idx].price,
    capacity: req.body.capacity !== undefined ? Math.max(1, Number(req.body.capacity)) : db.events[idx].capacity,
  };
  db.events[idx] = updated;
  writeDb(db);
  return res.json({ event: updated });
});

router.patch('/:id/publish', requireAuth, requireRole('admin'), (req, res) => {
  const db = readDb();
  const event = db.events.find((e) => e.id === req.params.id);
  if (!event) return res.status(404).json({ error: 'Event not found' });
  event.isPublished = Boolean(req.body?.isPublished ?? !event.isPublished);
  writeDb(db);
  return res.json({ event });
});

router.delete('/:id', requireAuth, requireRole('admin'), (req, res) => {
  const db = readDb();
  const before = db.events.length;
  db.events = db.events.filter((e) => e.id !== req.params.id);
  if (db.events.length === before) return res.status(404).json({ error: 'Event not found' });
  writeDb(db);
  return res.json({ deleted: true });
});

export default router;
