import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, CheckCircle2, Clock, MapPin, Printer, Search, Ticket } from 'lucide-react';

export default function TicketsView({ registrations, onGoToEvents }) {
  const [query, setQuery] = useState('');

  const filtered = registrations.filter((reg) => {
    const q = query.toLowerCase();
    return (
      reg.ticketId.toLowerCase().includes(q) ||
      reg.attendeeName.toLowerCase().includes(q) ||
      reg.eventTitle.toLowerCase().includes(q) ||
      reg.email.toLowerCase().includes(q)
    );
  });

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="section-title-wrap">
            <div className="hex-icon">
              <Ticket size={22} />
            </div>
            <div>
              <h2 className="section-title">My Tickets &amp; QR Passes</h2>
              <p className="section-sub">
                Present your scannable QR code at the event entrance for instant attendance check-in.
              </p>
            </div>
          </div>

          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              className="search-input"
              placeholder="Search Ticket ID, name, or event..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="panel" style={{ textAlign: 'center', padding: '44px 20px' }}>
            <h3 style={{ marginBottom: '8px' }}>No matching tickets found</h3>
            <p style={{ color: '#64748b', marginBottom: '18px' }}>
              Register for an upcoming college event to generate your QR ticket.
            </p>
            <button type="button" className="btn btn-primary" onClick={onGoToEvents}>
              Browse Events
            </button>
          </div>
        ) : (
          <div className="tickets-grid">
            {filtered.map((reg) => (
              <article key={reg.ticketId} className="ticket-pass">
                <div className="ticket-pass-head">
                  <div>
                    <div style={{ fontSize: '0.72rem', color: '#7dd3fc', fontWeight: 700 }}>
                      OFFICIAL E-TICKET
                    </div>
                    <div style={{ fontWeight: 700, fontSize: '1rem' }}>{reg.ticketId}</div>
                  </div>
                  <span
                    className={`status-badge ${reg.checkedIn ? 'status-success' : 'status-warning'}`}
                  >
                    {reg.checkedIn ? (
                      <>
                        <CheckCircle2 size={13} /> Checked In
                      </>
                    ) : (
                      <>
                        <Clock size={13} /> Valid Pass
                      </>
                    )}
                  </span>
                </div>

                <div className="ticket-pass-body">
                  <div className="qr-box">
                    <QRCodeSVG
                      value={JSON.stringify({
                        ticketId: reg.ticketId,
                        eventId: reg.eventId,
                        name: reg.attendeeName,
                      })}
                      size={108}
                    />
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <h4 style={{ fontSize: '1.02rem', marginBottom: '6px', color: '#0a1938' }}>
                      {reg.eventTitle}
                    </h4>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600, color: '#1565c0', marginBottom: '6px' }}>
                      {reg.attendeeName} ({reg.quantity}x)
                    </div>
                    <div className="event-meta">
                      <div className="event-meta-row">
                        <Calendar size={14} /> <span>{reg.eventDate}</span>
                      </div>
                      <div className="event-meta-row">
                        <MapPin size={14} /> <span>{reg.eventVenue}</span>
                      </div>
                    </div>
                    <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        {reg.paymentStatus}
                      </span>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => window.print()}
                      >
                        <Printer size={13} /> Print
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
