import { useState } from 'react';
import { AlertTriangle, CheckCircle2, QrCode, ScanLine, XCircle } from 'lucide-react';
import { api } from '../services/api';

export default function QRScannerPanel() {
  const [payload, setPayload] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const validate = async (value) => {
    const target = (value ?? payload).trim();
    if (!target) return;
    setLoading(true);
    try {
      const data = await api.validateTicket(target);
      setResult(data);
    } catch (err) {
      setResult({ status: 'invalid', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section">
      <div className="container">
        <div className="section-head">
          <div>
            <h2>QR Code Ticket Validation &amp; Attendance</h2>
            <p>Validate ticket QR payloads against the Express backend and prevent duplicate check-ins.</p>
          </div>
        </div>

        <div className="card" style={{ maxWidth: '640px', display: 'grid', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700 }}>
            <ScanLine size={20} color="#1565c0" />
            <span>Gate Scanner Console</span>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              validate();
            }}
            style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}
          >
            <input
              className="form-control"
              style={{ flex: 1, minWidth: '220px' }}
              placeholder="Enter Ticket Code (e.g. TKT-2026-8402) or QR JSON..."
              value={payload}
              onChange={(e) => setPayload(e.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <QrCode size={16} /> {loading ? 'Validating...' : 'Validate Ticket'}
            </button>
          </form>

          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 700 }}>QUICK TEST:</span>
            {['TKT-2026-8402', 'TKT-2026-8401', 'TKT-INVALID-999'].map((sample) => (
              <button
                key={sample}
                type="button"
                className="pill"
                onClick={() => {
                  setPayload(sample);
                  validate(sample);
                }}
              >
                {sample}
              </button>
            ))}
          </div>

          {result && (
            <div
              style={{
                padding: '16px',
                borderRadius: '12px',
                border: '1px solid',
                borderColor:
                  result.status === 'valid'
                    ? '#86efac'
                    : result.status === 'already_used'
                    ? '#fde68a'
                    : '#fca5a5',
                background:
                  result.status === 'valid'
                    ? '#f0fdf4'
                    : result.status === 'already_used'
                    ? '#fffbeb'
                    : '#fef2f2',
                display: 'flex',
                gap: '12px',
                alignItems: 'flex-start',
              }}
            >
              {result.status === 'valid' && <CheckCircle2 size={24} color="#16a34a" />}
              {result.status === 'already_used' && <AlertTriangle size={24} color="#d97706" />}
              {result.status === 'invalid' && <XCircle size={24} color="#dc2626" />}
              <div>
                <strong style={{ textTransform: 'uppercase', fontSize: '0.85rem' }}>
                  {result.status.replace('_', ' ')}
                </strong>
                <p style={{ fontSize: '0.9rem', marginTop: '3px' }}>{result.message}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
