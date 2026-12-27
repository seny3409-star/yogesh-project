import { useState } from 'react';
import { Download, LayoutDashboard, PlusCircle, Search, Trash2 } from 'lucide-react';

export default function DashboardView({
  events,
  registrations,
  onCreateEvent,
  onDeleteEvent,
  onResetDemoData,
}) {
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Technical',
    date: '2026-05-20',
    time: '10:00 AM',
    venue: '',
    price: 99,
    capacity: 150,
    description: '',
  });

  const totalRevenue = registrations.reduce((sum, r) => sum + (r.amountPaid || 0), 0);
  const totalTickets = registrations.reduce((sum, r) => sum + (r.quantity || 1), 0);
  const checkedInCount = registrations.filter((r) => r.checkedIn).length;
  const checkInRate =
    registrations.length > 0 ? Math.round((checkedInCount / registrations.length) * 100) : 0;

  const filteredParticipants = registrations.filter((r) => {
    const q = search.toLowerCase();
    return (
      r.attendeeName.toLowerCase().includes(q) ||
      r.ticketId.toLowerCase().includes(q) ||
      r.eventTitle.toLowerCase().includes(q) ||
      r.email.toLowerCase().includes(q)
    );
  });

  const handleAddEvent = (e) => {
    e.preventDefault();
    if (!newEvent.title.trim() || !newEvent.venue.trim()) return;
    onCreateEvent({
      ...newEvent,
      id: `evt-${Date.now().toString().slice(-6)}`,
      price: Number(newEvent.price) || 0,
      capacity: Number(newEvent.capacity) || 100,
      registered: 0,
      organizer: 'ATITECH EDU Organizer',
      highlights: ['QR Ticketing', 'Online Registration'],
    });
    setNewEvent({
      title: '',
      category: 'Technical',
      date: '2026-05-20',
      time: '10:00 AM',
      venue: '',
      price: 99,
      capacity: 150,
      description: '',
    });
    setShowForm(false);
  };

  const exportCsv = () => {
    const headers = [
      'Ticket ID',
      'Attendee Name',
      'Email',
      'Phone',
      'Department',
      'Event',
      'Quantity',
      'Amount Paid',
      'Payment Status',
      'Checked In',
    ];
    const rows = registrations.map((r) => [
      r.ticketId,
      r.attendeeName,
      r.email,
      r.phone,
      r.department,
      r.eventTitle,
      r.quantity,
      r.amountPaid,
      r.paymentStatus,
      r.checkedIn ? 'Yes' : 'No',
    ]);
    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'atitech-participants.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="section-title-wrap">
            <div className="hex-icon">
              <LayoutDashboard size={22} />
            </div>
            <div>
              <h2 className="section-title">Organizer Portal &amp; Analytics</h2>
              <p className="section-sub">
                Manage campus events, track revenue, and export the centralized participant database.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setShowForm((prev) => !prev)}
            >
              <PlusCircle size={17} /> {showForm ? 'Close Event Form' : 'Create New Event'}
            </button>
            <button type="button" className="btn btn-outline" onClick={exportCsv}>
              <Download size={16} /> Export CSV
            </button>
            <button type="button" className="btn btn-outline" onClick={onResetDemoData}>
              Reset Demo Data
            </button>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-label">Active Events</div>
            <div className="stat-value">{events.length}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Tickets Issued</div>
            <div className="stat-value">{totalTickets}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Total Revenue</div>
            <div className="stat-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Check-In Rate</div>
            <div className="stat-value">{checkInRate}%</div>
          </div>
        </div>

        {showForm && (
          <div className="panel" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '14px' }}>Publish New College Event</h3>
            <form onSubmit={handleAddEvent} className="form-grid">
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
                <div className="form-group">
                  <label>Event Title *</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Cloud & DevOps Symposium"
                    value={newEvent.title}
                    onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Category</label>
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
                </div>
                <div className="form-group">
                  <label>Date</label>
                  <input
                    type="date"
                    className="form-control"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Venue *</label>
                  <input
                    className="form-control"
                    placeholder="e.g. Main Auditorium"
                    value={newEvent.venue}
                    onChange={(e) => setNewEvent({ ...newEvent, venue: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Ticket Price (₹, 0 = Free)</label>
                  <input
                    type="number"
                    min="0"
                    className="form-control"
                    value={newEvent.price}
                    onChange={(e) => setNewEvent({ ...newEvent, price: e.target.value })}
                  />
                </div>
                <div className="form-group">
                  <label>Seat Capacity</label>
                  <input
                    type="number"
                    min="10"
                    className="form-control"
                    value={newEvent.capacity}
                    onChange={(e) => setNewEvent({ ...newEvent, capacity: e.target.value })}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  rows="2"
                  className="form-control"
                  placeholder="Brief overview of the event..."
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                />
              </div>
              <div>
                <button type="submit" className="btn btn-primary">
                  Publish Event
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="panel" style={{ marginBottom: '24px' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              marginBottom: '16px',
            }}
          >
            <h3>Centralized Participant Database</h3>
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                className="search-input"
                placeholder="Filter participants..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Ticket ID</th>
                  <th>Participant</th>
                  <th>Event</th>
                  <th>Qty</th>
                  <th>Payment</th>
                  <th>Attendance</th>
                </tr>
              </thead>
              <tbody>
                {filteredParticipants.map((r) => (
                  <tr key={r.ticketId}>
                    <td style={{ fontWeight: 700, color: '#0a1938' }}>{r.ticketId}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.attendeeName}</div>
                      <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{r.email}</div>
                    </td>
                    <td>{r.eventTitle}</td>
                    <td>{r.quantity}</td>
                    <td>
                      <div>{r.amountPaid === 0 ? 'Free' : `₹${r.amountPaid}`}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{r.paymentStatus}</div>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${r.checkedIn ? 'status-success' : 'status-warning'}`}
                      >
                        {r.checkedIn ? 'Checked In' : 'Registered'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="panel">
          <h3 style={{ marginBottom: '14px' }}>Event Capacity &amp; Occupancy</h3>
          <div style={{ display: 'grid', gap: '12px' }}>
            {events.map((evt) => {
              const pct = Math.min(100, Math.round((evt.registered / evt.capacity) * 100));
              return (
                <div
                  key={evt.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr auto',
                    gap: '12px',
                    alignItems: 'center',
                    padding: '12px',
                    borderRadius: '10px',
                    background: '#f4f7fb',
                    border: '1px solid #dbe4f0',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '0.92rem' }}>{evt.title}</strong>
                      <span style={{ fontSize: '0.82rem', color: '#334155', fontWeight: 600 }}>
                        {evt.registered} / {evt.capacity} ({pct}%)
                      </span>
                    </div>
                    <div className="seat-bar-track">
                      <div className="seat-bar-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    title="Delete event"
                    onClick={() => onDeleteEvent(evt.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
