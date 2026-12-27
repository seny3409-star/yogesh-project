import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Ticket, X } from 'lucide-react';

export default function BookingModal({ event, onClose, onConfirmBooking }) {
  const [step, setStep] = useState('details'); // details | payment | success
  const [form, setForm] = useState({
    attendeeName: '',
    email: '',
    phone: '',
    department: '',
    quantity: 1,
  });
  const [paymentMethod, setPaymentMethod] = useState('UPI (Razorpay Test)');
  const [error, setError] = useState('');
  const [createdTicket, setCreatedTicket] = useState(null);

  if (!event) return null;

  const totalAmount = event.price * form.quantity;
  const remainingSeats = Math.max(0, event.capacity - event.registered);

  const handleDetailsSubmit = (e) => {
    e.preventDefault();
    if (!form.attendeeName.trim() || !form.email.trim() || !form.phone.trim()) {
      setError('Please fill in your name, email, and phone number.');
      return;
    }
    if (form.quantity > remainingSeats) {
      setError(`Only ${remainingSeats} seats remaining for this event.`);
      return;
    }
    setError('');
    if (totalAmount === 0) {
      completeBooking('Free Pass', 'free_pass_' + Date.now().toString().slice(-6));
    } else {
      setStep('payment');
    }
  };

  const completeBooking = (statusLabel, paymentId) => {
    const ticketId = `ATI-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket = {
      ticketId,
      eventId: event.id,
      eventTitle: event.title,
      eventDate: event.date,
      eventVenue: event.venue,
      attendeeName: form.attendeeName.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      department: form.department.trim() || 'General',
      quantity: Number(form.quantity),
      amountPaid: totalAmount,
      paymentId,
      paymentStatus: statusLabel,
      checkedIn: false,
      checkedInAt: null,
      bookedAt: new Date().toLocaleString(),
    };
    onConfirmBooking(newTicket);
    setCreatedTicket(newTicket);
    setStep('success');
  };

  const handleRazorpayTestPay = () => {
    const mockPayId = `pay_test_${Math.floor(10000000 + Math.random() * 89999999)}`;
    completeBooking('Paid (Razorpay Test)', mockPayId);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Event Registration">
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <div style={{ fontSize: '0.75rem', color: '#7dd3fc', fontWeight: 700 }}>
              {event.category.toUpperCase()} REGISTRATION
            </div>
            <h3 style={{ fontSize: '1.1rem' }}>{event.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              background: 'rgba(255,255,255,0.12)',
              border: 'none',
              color: '#fff',
              borderRadius: '8px',
              padding: '6px',
              cursor: 'pointer',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {step === 'details' && (
            <form onSubmit={handleDetailsSubmit} className="form-grid">
              {error && (
                <div
                  style={{
                    background: '#fee2e2',
                    color: '#dc2626',
                    padding: '10px 12px',
                    borderRadius: '8px',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                  }}
                >
                  {error}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="attendeeName">Full Name *</label>
                <input
                  id="attendeeName"
                  className="form-control"
                  placeholder="e.g. Yogesh Kumar"
                  value={form.attendeeName}
                  onChange={(e) => setForm({ ...form, attendeeName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">College / Personal Email *</label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  placeholder="e.g. yogesh@college.edu"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                <div className="form-group">
                  <label htmlFor="phone">Phone Number *</label>
                  <input
                    id="phone"
                    className="form-control"
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="quantity">Tickets</label>
                  <select
                    id="quantity"
                    className="form-control"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                  >
                    {[1, 2, 3, 4].map((num) => (
                      <option key={num} value={num} disabled={num > remainingSeats}>
                        {num} {num === 1 ? 'Ticket' : 'Tickets'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="department">Department / Course</label>
                <input
                  id="department"
                  className="form-control"
                  placeholder="e.g. B.Tech CSE (3rd Year)"
                  value={form.department}
                  onChange={(e) => setForm({ ...form, department: e.target.value })}
                />
              </div>

              <div
                style={{
                  background: '#f4f7fb',
                  border: '1px solid #dbe4f0',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>Total Payable</span>
                <span style={{ fontWeight: 800, fontSize: '1.15rem', color: '#0a1938' }}>
                  {totalAmount === 0 ? 'FREE' : `₹${totalAmount}`}
                </span>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>
                {totalAmount === 0 ? (
                  <>
                    <Ticket size={17} /> Generate Free QR Ticket
                  </>
                ) : (
                  <>
                    <CreditCard size={17} /> Proceed to Razorpay (Test Mode)
                  </>
                )}
              </button>
            </form>
          )}

          {step === 'payment' && (
            <div className="form-grid">
              <div
                style={{
                  background: '#0a1938',
                  color: '#fff',
                  padding: '16px',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#7dd3fc', fontWeight: 700 }}>
                    RAZORPAY CHECKOUT (TEST MODE)
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem' }}>{form.attendeeName}</div>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>₹{totalAmount}</div>
              </div>

              <div className="form-group">
                <label>Select Test Payment Method</label>
                <div style={{ display: 'grid', gap: '8px' }}>
                  {['UPI (Razorpay Test)', 'Test Visa / RuPay Card', 'NetBanking Sandbox'].map(
                    (method) => (
                      <button
                        key={method}
                        type="button"
                        onClick={() => setPaymentMethod(method)}
                        className="btn btn-outline"
                        style={{
                          justifyContent: 'flex-start',
                          borderColor: paymentMethod === method ? '#1e88e5' : '#dbe4f0',
                          background: paymentMethod === method ? '#eff6ff' : '#fff',
                        }}
                      >
                        <ShieldCheck size={16} color="#1565c0" />
                        {method}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8rem', color: '#64748b' }}>
                <Lock size={14} />
                <span>Simulated Razorpay Test Mode — no real money is charged.</span>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setStep('details')}
                  style={{ flex: 1 }}
                >
                  Back
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleRazorpayTestPay}
                  style={{ flex: 2 }}
                >
                  Pay ₹{totalAmount} Now
                </button>
              </div>
            </div>
          )}

          {step === 'success' && createdTicket && (
            <div style={{ textAlign: 'center', display: 'grid', gap: '14px' }}>
              <div style={{ color: '#16a34a', display: 'flex', justifyContent: 'center' }}>
                <CheckCircle2 size={44} />
              </div>
              <div>
                <h3 style={{ color: '#0a1938' }}>Ticket Confirmed!</h3>
                <p style={{ fontSize: '0.88rem', color: '#64748b', marginTop: '4px' }}>
                  Your QR pass is saved in <strong>My Tickets</strong> and added to the Participant
                  Database.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  background: '#f4f7fb',
                  padding: '18px',
                  borderRadius: '14px',
                  border: '1px solid #dbe4f0',
                  gap: '10px',
                }}
              >
                <div className="qr-box">
                  <QRCodeSVG
                    value={JSON.stringify({
                      ticketId: createdTicket.ticketId,
                      eventId: createdTicket.eventId,
                      name: createdTicket.attendeeName,
                    })}
                    size={132}
                  />
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0a1938' }}>
                  {createdTicket.ticketId}
                </div>
                <div style={{ fontSize: '0.84rem', color: '#334155' }}>
                  {createdTicket.attendeeName} • {createdTicket.quantity} Ticket(s) •{' '}
                  {createdTicket.paymentStatus}
                </div>
              </div>

              <button type="button" className="btn btn-primary" onClick={onClose}>
                Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
