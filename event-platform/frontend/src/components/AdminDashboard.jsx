import { useEffect, useState } from 'react';
import { Download, Eye, EyeOff, PlusCircle, Trash2 } from 'lucide-react';
import { api } from '../services/api';

export default function AdminDashboard({ onEventsUpdated }) {
  const [overview, setOverview] = useState(null);
  const [events, setEvents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Technical',
    eventDate: '2026-06-25',
    eventTime: '10:00 AM',
    venue: '',
    posterUrl: '',
    price: 199,
    capacity: 150,
    description: '',
  });

  const loadAll = async () => {
    try {
      const [ov, ev, py] = await Promise.all([
        api.getAnalyticsOverview(),
        api.getEvents({ includeUnpublished: 'true' }),
        api.getPayments(),
      ]);
      setOverview(ov);
      setEvents(ev.events || []);
      setPayments(py.payments || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.createEvent(newEvent);
      setNewEvent({
        title: '',
        category: 'Technical',
        eventDate: '2026-06-25',
        eventTime: '10:00 AM',
        venue: '',
        posterUrl: '',
        price: 199,
        capacity: 150,
        description: '',
      });
      setShowForm(false);
      await loadAll();
      onEventsUpdated?.();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTogglePublish = async (evt) => {
    await api.togglePublish(evt.id, !evt.isPublished);
    await loadAll();
    onEventsUpdated?.();
  };

  const handleDeleteEvent = async (id) => {
    await api.deleteEvent(id);
    await loadAll();
    onEventsUpdated?.();
  };

  const handleExportCsv = async () => {
    const csv = await api.exportCsv();
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'campus-events-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!overview) {
    return (
      <section className="section">
        <div className="container">
          <div className="card">{error || 'Loading Admin Dashboard...'}</div>
        </div>
      </section>
    );
  }

  const { kpis, eventPerformance, recentRegistrations } = overview;

  return (
    <section className="section">
      <div className="container" style={{ display: 'grid', gap: '24px' }}>
        <div className="section-head" style={{ marginBottom: 0 }}>
          <div>
            <h2>Admin Dashboard &amp; Analytics</h2>
            <p>Manage events, monitor Razorpay payments, track attendance, and export CSV reports.</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => setShowForm((p) => !p)}>
              <PlusCircle size={16} /> {showForm ? 'Close Form' : 'Create Event'}
            </button>
            <button type="button" className="btn btn-outline" onClick={handleExportCsv}>
              <Download size={16} /> Export CSV Report
            </button>
          </div>
        </div>

        {error && <div className="badge badge-danger">{error}</div>}

        <div className="grid-4">
          <div className="card">
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>TOTAL EVENTS</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{kpis.totalEvents}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>TICKETS SOLD</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{kpis.totalTicketsSold}</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
              Confirmed: {kpis.confirmedBookings} • Pending: {kpis.pendingPayments}
            </div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>TOTAL REVENUE</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>₹{kpis.totalRevenue.toLocaleString('en-IN')}</div>
          </div>
          <div className="card">
            <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>ATTENDANCE RATE</div>
            <div style={{ fontSize: '1.8rem', fontWeight: 800 }}>{kpis.attendancePercentage}%</div>
            <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{kpis.totalCheckedIn} checked in</div>
          </div>
        </div>

        {showForm && (
          <div className="card">
            <h3 style={{ marginBottom: '14px' }}>Create New Event</h3>
            <form onSubmit={handleCreateEvent} style={{ display: 'grid', gap: '12px' }}>
              <div className="grid-3">
                <input
                  className="form-control"
                  placeholder="Event Title *"
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  required
                />
                <select
                  className="form-control"
                  value={newEvent.category}
                  onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                >
                  <option value="Technical">Technical</option>
                  <option value="Hackathon">Hackathon</option>
                  <option value="Workshop">Workshop</option>
                  <option value="Cultural">Cultural</option>
                </select>
                <input
                  type="date"
                  className="form-control"
                  value={newEvent.eventDate}
                  onChange={(e) => setNewEvent({ ...newEvent, eventDate: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="Time (e.g. 10:00 AM)"
                  value={newEvent.eventTime}
                  onChange={(e) => setNewEvent({ ...newEvent, eventTime: e.target.value })}
                />
                <input
                  className="form-control"
                  placeholder="Venue *"
                  value={newEvent.venue}
                  onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                  required
                />
                <input
                  className="form-control"
                  placeholder="Poster Image URL (optional)"
                  value={newEvent.posterUrl}
                  onChange={(e) => setNewEvent({ ...newEvent, posterUrl: e.target.value })}
                />
                <input
                  type="number"
                  min="0"
                  className="form-control"
                  placeholder="Price (INR)"
                  value={newEvent.price}
                  onChange={(e) => setNewEvent({ ...newEvent, price: e.target.value })}
                />
                <input
                  type="number"
                  min="1"
                  className="form-control"
                  placeholder="Capacity"
                  value={newEvent.capacity}
                  onChange={(e) => setNewEvent({ ...newEvent, capacity: e.target.value })}
                />
              </div>
              <textarea
                rows="2"
                className="form-control"
                placeholder="Event description..."
                value={newEvent.description}
                onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
              />
              <div>
                <button type="submit" className="btn btn-primary">
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="card">
          <h3 style={{ marginBottom: '14px' }}>Event Performance &amp; Management</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {events.map((evt) => {
              const perf = eventPerformance.find((p) => p.eventId === evt.id);
              const pct = Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100));
              return (
                <div
                  key={evt.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '12px',
                    padding: '12px',
                    borderRadius: '10px',
                    background: '#f8fafc',
                    border: '1px solid #dce5f2',
                  }}
                >
                  <div style={{ flex: 1, minWidth: '220px' }}>
                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '6px' }}>
                      <strong>{evt.title}</strong>
                      <span className={`badge ${evt.isPublished ? 'badge-success' : 'badge-warning'}`}>
                        {evt.isPublished ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <div className="progress-track">
                      <div className="progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '4px' }}>
                      {evt.registeredCount}/{evt.capacity} seats • Revenue: ₹{perf?.revenue || 0} • Checked In:{' '}
                      {perf?.checkedInCount || 0}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleTogglePublish(evt)}>
                      {evt.isPublished ? <EyeOff size={14} /> : <Eye size={14} />}
                      {evt.isPublished ? 'Unpublish' : 'Publish'}
                    </button>
                    <button type="button" className="btn btn-outline btn-sm" onClick={() => handleDeleteEvent(evt.id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '14px' }}>Recent Registrations &amp; Bookings</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Booking</th>
                  <th>Participant</th>
                  <th>Event</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Ticket</th>
                </tr>
              </thead>
              <tbody>
                {recentRegistrations.map((r) => (
                  <tr key={r.bookingId}>
                    <td><strong>{r.bookingCode}</strong></td>
                    <td>
                      <div>{r.participantName}</div>
                      <div style={{ fontSize: '0.76rem', color: '#64748b' }}>{r.email}</div>
                    </td>
                    <td>{r.eventTitle}</td>
                    <td>{r.totalAmount === 0 ? 'FREE' : `₹${r.totalAmount}`}</td>
                    <td>
                      <span className={`badge ${r.status === 'confirmed' ? 'badge-success' : 'badge-warning'}`}>
                        {r.status}
                      </span>
                    </td>
                    <td>{r.ticketCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '14px' }}>Payment Transaction Records (Razorpay Test Mode)</h3>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Payment ID</th>
                  <th>Participant</th>
                  <th>Event</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{p.razorpayOrderId}</td>
                    <td>{p.razorpayPaymentId || '—'}</td>
                    <td>{p.participantName}</td>
                    <td>{p.eventTitle}</td>
                    <td>₹{p.amount}</td>
                    <td>
                      <span className={`badge ${p.status === 'verified' ? 'badge-success' : 'badge-warning'}`}>
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
