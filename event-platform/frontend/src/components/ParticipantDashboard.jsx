import { useEffect, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Calendar, Download, MapPin, Ticket } from 'lucide-react';
import { api } from '../services/api';

export default function ParticipantDashboard({ user, onOpenAuth, onGoHome }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    api
      .getMyTickets()
      .then((res) => setTickets(res.tickets || []))
      .catch(() => setTickets([]))
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) {
    return (
      <section className="section">
        <div className="container">
          <div className="card" style={{ textAlign: 'center', padding: '44px 20px' }}>
            <h2 style={{ marginBottom: '8px' }}>Sign In to View Your Digital Tickets</h2>
            <p style={{ color: '#64748b', marginBottom: '18px' }}>
              Access your booking history, Razorpay payment receipts, and downloadable QR passes.
            </p>
            <button type="button" className="btn btn-primary" onClick={onOpenAuth}>
              Sign In / Register
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>Participant Dashboard — My Tickets</h2>
            <p>Signed in as {user.name} ({user.email})</p>
          </div>
          <button type="button" className="btn btn-outline" onClick={onGoHome}>
            Browse More Events
          </button>
        </div>

        {loading ? (
          <div className="card">Loading your tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '40px 20px' }}>
            <Ticket size={36} color="#1565c0" style={{ marginBottom: '8px' }} />
            <h3>No Tickets Yet</h3>
            <p style={{ color: '#64748b', marginBottom: '16px' }}>
              Register for an event to receive your unique QR ticket.
            </p>
            <button type="button" className="btn btn-primary" onClick={onGoHome}>
              Explore Events
            </button>
          </div>
        ) : (
          <div className="events-grid">
            {tickets.map((t) => (
              <article key={t.id} className="card" style={{ display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>{t.ticketCode}</strong>
                  <span className={`badge ${t.status === 'used' ? 'badge-success' : 'badge-blue'}`}>
                    {t.status === 'used' ? 'Checked In' : 'Valid Pass'}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '14px', alignItems: 'center' }}>
                  <div style={{ background: '#f8fafc', padding: '8px', borderRadius: '8px', border: '1px solid #dce5f2' }}>
                    <QRCodeSVG value={t.qrPayload} size={92} />
                  </div>
                  <div style={{ fontSize: '0.86rem', display: 'grid', gap: '4px' }}>
                    <strong style={{ fontSize: '0.96rem' }}>{t.event?.title}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}>
                      <Calendar size={13} /> {t.event?.eventDate}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b' }}>
                      <MapPin size={13} /> {t.event?.venue}
                    </div>
                    <div style={{ color: '#64748b' }}>Booking: {t.booking?.bookingCode}</div>
                  </div>
                </div>

                <button type="button" className="btn btn-outline btn-sm" onClick={() => window.print()}>
                  <Download size={14} /> Print / Save Ticket
                </button>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
