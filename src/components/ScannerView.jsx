import { useState } from 'react';
import { AlertTriangle, CheckCircle2, QrCode, ScanLine, ShieldCheck, XCircle } from 'lucide-react';

export default function ScannerView({ registrations, onCheckIn }) {
  const [ticketInput, setTicketInput] = useState('');
  const [scanResult, setScanResult] = useState(null);

  const validateTicket = (rawValue) => {
    let targetId = rawValue.trim();
    if (!targetId) return;

    // Support both raw Ticket ID (ATI-2026-XXXX) and JSON QR payload
    if (targetId.startsWith('{')) {
      try {
        const parsed = JSON.parse(targetId);
        if (parsed.ticketId) targetId = parsed.ticketId;
      } catch {
        // Fallback to raw string match
      }
    }

    const match = registrations.find(
      (r) => r.ticketId.toLowerCase() === targetId.toLowerCase()
    );

    if (!match) {
      setScanResult({
        status: 'invalid',
        title: 'Invalid Ticket',
        message: `No registration found for "${targetId}". Entry denied.`,
      });
      return;
    }

    if (match.checkedIn) {
      setScanResult({
        status: 'duplicate',
        title: 'Already Checked In',
        message: `${match.attendeeName} (${match.ticketId}) was already scanned at ${match.checkedInAt}.`,
        ticket: match,
      });
      return;
    }

    onCheckIn(match.ticketId);
    setScanResult({
      status: 'valid',
      title: 'Entry Approved & Checked In',
      message: `${match.attendeeName} verified for ${match.eventTitle}.`,
      ticket: match,
    });
    setTicketInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    validateTicket(ticketInput);
  };

  const checkedInCount = registrations.filter((r) => r.checkedIn).length;

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div className="section-title-wrap">
            <div className="hex-icon">
              <QrCode size={22} />
            </div>
            <div>
              <h2 className="section-title">QR Ticket Validation &amp; Attendance</h2>
              <p className="section-sub">
                Scan or enter a Ticket ID to verify payment and log real-time gate attendance.
              </p>
            </div>
          </div>

          <div className="status-badge status-success" style={{ fontSize: '0.88rem', padding: '8px 14px' }}>
            <ShieldCheck size={16} />
            {checkedInCount} / {registrations.length} Checked In
          </div>
        </div>

        <div className="architecture-grid">
          <div className="panel">
            <h3 style={{ marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ScanLine size={20} color="#1565c0" /> Gate Check-In Console
            </h3>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: '16px' }}>
              Enter a Ticket ID (e.g. <code>ATI-2026-3720</code>) or paste a scanned QR JSON payload.
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '10px', marginBottom: '18px' }}>
              <input
                type="text"
                className="form-control"
                placeholder="Enter Ticket ID or QR payload..."
                value={ticketInput}
                onChange={(e) => setTicketInput(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">
                Validate
              </button>
            </form>

            <div style={{ marginBottom: '18px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', marginBottom: '8px' }}>
                QUICK TEST TICKETS (CLICK TO SIMULATE SCAN):
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {registrations.slice(0, 5).map((r) => (
                  <button
                    key={r.ticketId}
                    type="button"
                    className="pill-btn"
                    onClick={() => validateTicket(r.ticketId)}
                  >
                    {r.ticketId} ({r.checkedIn ? 'Scanned' : 'Pending'})
                  </button>
                ))}
                <button
                  type="button"
                  className="pill-btn"
                  onClick={() => validateTicket('ATI-FAKE-9999')}
                >
                  Test Invalid QR
                </button>
              </div>
            </div>

            {scanResult && (
              <div
                style={{
                  padding: '16px',
                  borderRadius: '12px',
                  border: '1px solid',
                  borderColor:
                    scanResult.status === 'valid'
                      ? '#86efac'
                      : scanResult.status === 'duplicate'
                      ? '#fde68a'
                      : '#fca5a5',
                  background:
                    scanResult.status === 'valid'
                      ? '#f0fdf4'
                      : scanResult.status === 'duplicate'
                      ? '#fffbeb'
                      : '#fef2f2',
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                }}
              >
                {scanResult.status === 'valid' && <CheckCircle2 size={24} color="#16a34a" />}
                {scanResult.status === 'duplicate' && <AlertTriangle size={24} color="#d97706" />}
                {scanResult.status === 'invalid' && <XCircle size={24} color="#dc2626" />}
                <div>
                  <h4 style={{ fontSize: '1rem', marginBottom: '3px' }}>{scanResult.title}</h4>
                  <p style={{ fontSize: '0.88rem', color: '#334155' }}>{scanResult.message}</p>
                </div>
              </div>
            )}
          </div>

          <div className="panel">
            <h3 style={{ marginBottom: '14px' }}>Live Attendance Log</h3>
            <div style={{ display: 'grid', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
              {registrations.map((r) => (
                <div
                  key={r.ticketId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: '#f4f7fb',
                    border: '1px solid #dbe4f0',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{r.attendeeName}</div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
                      {r.ticketId} • {r.eventTitle}
                    </div>
                  </div>
                  <span className={`status-badge ${r.checkedIn ? 'status-success' : 'status-warning'}`}>
                    {r.checkedIn ? 'Checked In' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
