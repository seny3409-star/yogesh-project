import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, CreditCard, Download, ShieldCheck, Ticket, X } from 'lucide-react';
import { api } from '../services/api';

export default function BookingCheckoutModal({ event, user, onClose, onCompleted }) {
  const [step, setStep] = useState('form'); // form | payment | confirmed
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    college: user?.college || '',
    department: '',
    quantity: 1,
  });
  const [bookingData, setBookingData] = useState(null);
  const [orderData, setOrderData] = useState(null);
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  if (!event) return null;

  const remaining = Math.max(0, event.capacity - event.registeredCount);
  const total = Number(event.price) * Number(form.quantity || 1);

  const handleCreateBooking = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.createBooking({
        eventId: event.id,
        ...form,
        quantity: Number(form.quantity),
      });
      setBookingData(res.booking);

      if (!res.requiresPayment) {
        setTicket(res.ticket);
        setStep('confirmed');
        onCompleted();
      } else {
        const order = await api.createPaymentOrder(res.booking.id);
        setOrderData(order);
        setStep('payment');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTestPayment = async (simulateFailure = false) => {
    setError('');
    setLoading(true);
    try {
      const res = await api.verifyPayment({
        bookingId: bookingData.id,
        razorpay_order_id: orderData.orderId,
        razorpay_payment_id: `pay_test_${Date.now().toString().slice(-6)}`,
        razorpay_signature: 'test_signature',
        simulateFailure,
      });
      setTicket(res.ticket);
      setStep('confirmed');
      onCompleted();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const downloadTicketJson = () => {
    const content = [
      '=== EVENTFLOW OFFICIAL DIGITAL TICKET ===',
      `Event: ${event.title}`,
      `Date: ${event.eventDate} | ${event.eventTime}`,
      `Venue: ${event.venue}`,
      `Booking ID: ${bookingData?.bookingCode}`,
      `Ticket Code: ${ticket?.ticketCode}`,
      `Attendee: ${form.name} (${form.email})`,
      `College: ${form.college}`,
      `Amount Paid: INR ${total}`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ticket?.ticketCode || 'ticket'}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Ticket Booking">
      <div className="modal-card">
        <div className="modal-head">
          <div>
            <div style={{ fontSize: '0.74rem', color: '#7dd3fc', fontWeight: 700 }}>
              {event.category.toUpperCase()} BOOKING
            </div>
            <h3>{event.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'grid', gap: '14px' }}>
          {error && (
            <div className="badge badge-danger" style={{ padding: '10px 12px', borderRadius: '8px' }}>
              {error}
            </div>
          )}

          {step === 'form' && (
            <form onSubmit={handleCreateBooking} style={{ display: 'grid', gap: '12px' }}>
              <input
                className="form-control"
                placeholder="Participant Full Name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                type="email"
                className="form-control"
                placeholder="Email Address *"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <input
                  className="form-control"
                  placeholder="Phone Number *"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  required
                />
                <select
                  className="form-control"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })}
                >
                  {[1, 2, 3, 4].map((q) => (
                    <option key={q} value={q} disabled={q > remaining}>
                      {q} {q === 1 ? 'Ticket' : 'Tickets'}
                    </option>
                  ))}
                </select>
              </div>
              <input
                className="form-control"
                placeholder="College / University *"
                value={form.college}
                onChange={(e) => setForm({ ...form, college: e.target.value })}
                required
              />
              <input
                className="form-control"
                placeholder="Department & Year (optional)"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
              />

              <div
                style={{
                  background: '#f4f7fb',
                  padding: '12px 14px',
                  borderRadius: '10px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontWeight: 700,
                }}
              >
                <span>Total Payable</span>
                <span>{total === 0 ? 'FREE' : `₹${total}`}</span>
              </div>

              <button type="submit" className="btn btn-primary" disabled={loading}>
                {total === 0 ? <Ticket size={16} /> : <CreditCard size={16} />}
                {loading
                  ? 'Processing...'
                  : total === 0
                  ? 'Confirm Free Registration'
                  : 'Create Order & Pay (Razorpay Test)'}
              </button>
            </form>
          )}

          {step === 'payment' && orderData && (
            <div style={{ display: 'grid', gap: '14px' }}>
              <div
                style={{
                  background: '#071530',
                  color: '#fff',
                  padding: '16px',
                  borderRadius: '12px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: '0.74rem', color: '#7dd3fc', fontWeight: 700 }}>
                    RAZORPAY TEST ORDER CREATED
                  </div>
                  <div style={{ fontSize: '0.86rem' }}>Order: {orderData.orderId}</div>
                  <div style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>
                    Booking: {bookingData?.bookingCode}
                  </div>
                </div>
                <div style={{ fontSize: '1.35rem', fontWeight: 800 }}>₹{total}</div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.84rem', color: '#334155' }}>
                <ShieldCheck size={16} color="#1565c0" />
                <span>Backend verifies payment signature before issuing QR ticket.</span>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => handleTestPayment(true)}
                  disabled={loading}
                >
                  Simulate Failure
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  onClick={() => handleTestPayment(false)}
                  disabled={loading}
                >
                  {loading ? 'Verifying...' : `Complete Test Payment (₹${total})`}
                </button>
              </div>
            </div>
          )}

          {step === 'confirmed' && ticket && (
            <div style={{ textAlign: 'center', display: 'grid', gap: '14px' }}>
              <div style={{ color: '#16a34a', display: 'flex', justifyContent: 'center' }}>
                <CheckCircle2 size={44} />
              </div>
              <h3>Booking Confirmed!</h3>
              <div
                style={{
                  background: '#f4f7fb',
                  padding: '18px',
                  borderRadius: '14px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '10px',
                }}
              >
                <div style={{ background: '#fff', padding: '10px', borderRadius: '10px' }}>
                  <QRCodeSVG value={ticket.qrPayload} size={136} />
                </div>
                <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{ticket.ticketCode}</div>
                <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
                  Booking ID: {bookingData?.bookingCode}
                </div>
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" className="btn btn-outline" onClick={downloadTicketJson} style={{ flex: 1 }}>
                  <Download size={16} /> Download Ticket
                </button>
                <button type="button" className="btn btn-primary" onClick={onClose} style={{ flex: 1 }}>
                  Done
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
