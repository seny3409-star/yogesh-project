import { useEffect, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Cloud,
  CreditCard,
  MapPin,
  Phone,
  QrCode,
  Search,
  Server,
  ShieldCheck,
  Ticket,
} from 'lucide-react';
import { api, setToken } from './services/api';
import Navbar from './components/Navbar';
import AuthModal from './components/AuthModal';
import BookingCheckoutModal from './components/BookingCheckoutModal';
import ParticipantDashboard from './components/ParticipantDashboard';
import QRScannerPanel from './components/QRScannerPanel';
import AdminDashboard from './components/AdminDashboard';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [events, setEvents] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [showAuth, setShowAuth] = useState(false);
  const [bookingEvent, setBookingEvent] = useState(null);

  const loadEvents = () => {
    api
      .getEvents({ category, search })
      .then((res) => setEvents(res.events || []))
      .catch(() => setEvents([]));
  };

  useEffect(() => {
    api
      .me()
      .then((res) => setUser(res.user))
      .catch(() => setUser(null));
  }, []);

  useEffect(() => {
    loadEvents();
  }, [category, search]);

  const handleLogout = () => {
    setToken('');
    setUser(null);
    if (activeTab === 'admin') setActiveTab('home');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        user={user}
        onOpenAuth={() => setShowAuth(true)}
        onLogout={handleLogout}
      />

      <main style={{ flex: 1 }}>
        {activeTab === 'home' && (
          <>
            <section className="hero">
              <div className="container hero-grid">
                <div>
                  <div className="hero-badge">CAMPUS SAAS PLATFORM • REACT + NODE.JS + RAZORPAY</div>
                  <h1>Event Registration &amp; Ticketing Platform</h1>
                  <p className="hero-sub">
                    Automate college event registrations, Razorpay Test Mode ticket payments,
                    QR-based gate attendance validation, and real-time analytics in one unified
                    platform.
                  </p>
                  <div className="hero-actions">
                    <button type="button" className="btn btn-primary" onClick={() => setShowAuth(true)}>
                      Get Started
                    </button>
                    <a href="#events-catalog" className="btn btn-light-outline" style={{ textDecoration: 'none' }}>
                      Explore Events
                    </a>
                  </div>
                </div>

                <div className="hero-card">
                  <div className="hero-card-block">
                    <div className="hero-card-label">PROBLEM OVERVIEW</div>
                    <p style={{ fontSize: '0.92rem', color: '#334155' }}>
                      College events face manual registrations, payment confusion, poor attendee
                      tracking, and no centralized participant database.
                    </p>
                  </div>
                  <div className="hero-card-block">
                    <div className="hero-card-label">OBJECTIVE</div>
                    <p style={{ fontSize: '0.92rem', color: '#334155' }}>
                      Create a platform that automates event registration, ticket booking, payment
                      processing, QR-based attendance management, and event analytics.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Events Catalog */}
            <section id="events-catalog" className="section">
              <div className="container">
                <div className="section-head">
                  <div>
                    <h2>Upcoming College Events</h2>
                    <p>Book free or paid tickets online and get instant scannable QR passes.</p>
                  </div>
                </div>

                <div className="filter-bar">
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                    {['All', 'Hackathon', 'Workshop', 'Technical', 'Cultural'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`pill ${category === cat ? 'active' : ''}`}
                        onClick={() => setCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                  <div style={{ position: 'relative', minWidth: '240px' }}>
                    <Search
                      size={16}
                      style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }}
                    />
                    <input
                      className="form-control"
                      style={{ paddingLeft: '36px' }}
                      placeholder="Search events or venues..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                <div className="events-grid">
                  {events.map((evt) => {
                    const pct = Math.min(100, Math.round((evt.registeredCount / evt.capacity) * 100));
                    const isFull = evt.registeredCount >= evt.capacity;
                    return (
                      <article key={evt.id} className="event-card">
                        <img className="event-poster" src={evt.posterUrl} alt={evt.title} loading="lazy" />
                        <div className="event-body">
                          <div className="event-top-row">
                            <span className="badge badge-blue">{evt.category}</span>
                            <strong>{evt.price === 0 ? 'FREE' : `₹${evt.price}`}</strong>
                          </div>
                          <h3 style={{ fontSize: '1.12rem' }}>{evt.title}</h3>
                          <p style={{ fontSize: '0.86rem', color: '#64748b' }}>{evt.description}</p>
                          <div style={{ fontSize: '0.82rem', color: '#475569', display: 'grid', gap: '4px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <Calendar size={14} /> {evt.eventDate} • {evt.eventTime}
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <MapPin size={14} /> {evt.venue}
                            </div>
                          </div>
                          <div style={{ marginTop: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: '4px' }}>
                              <span>Availability</span>
                              <span>{evt.capacity - evt.registeredCount} seats left</span>
                            </div>
                            <div className="progress-track">
                              <div className="progress-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary"
                            disabled={isFull}
                            onClick={() => setBookingEvent(evt)}
                          >
                            <Ticket size={16} /> {isFull ? 'Sold Out' : 'Book Ticket'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 4 Technical Showcase Cards */}
            <section className="section section-white">
              <div className="container">
                <div className="section-head">
                  <div>
                    <h2>Platform Architecture &amp; Engineering</h2>
                    <p>Production-ready full-stack modules powering every stage of campus events.</p>
                  </div>
                </div>

                <div className="grid-4">
                  <div className="card">
                    <CreditCard size={28} color="#1565c0" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '6px' }}>Payment Gateway Integration</h3>
                    <p style={{ fontSize: '0.86rem', color: '#64748b' }}>
                      Razorpay Test Mode order creation, checkout flow, and backend HMAC-SHA256
                      signature verification without storing sensitive credentials.
                    </p>
                  </div>

                  <div className="card">
                    <QrCode size={28} color="#1565c0" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '6px' }}>QR Code Validation</h3>
                    <p style={{ fontSize: '0.86rem', color: '#64748b' }}>
                      Unique QR code per confirmed ticket with backend gate verification,
                      duplicate-entry blocking, and automatic attendance logging.
                    </p>
                  </div>

                  <div className="card">
                    <Server size={28} color="#1565c0" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '6px' }}>Backend APIs</h3>
                    <p style={{ fontSize: '0.86rem', color: '#64748b' }}>
                      RESTful Node.js &amp; Express APIs with JWT authentication, role-based access
                      control, input validation, and Supabase/PostgreSQL schema.
                    </p>
                  </div>

                  <div className="card">
                    <Cloud size={28} color="#1565c0" style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '1.05rem', marginBottom: '6px' }}>Deployment</h3>
                    <p style={{ fontSize: '0.86rem', color: '#64748b' }}>
                      Configured for Vercel/Netlify frontend hosting, Render backend APIs, CORS,
                      and environment-based secret management.
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Outcome & Impact + Contact Section */}
            <section className="section">
              <div className="container outcome-contact-grid">
                <div className="card">
                  <h2 style={{ marginBottom: '14px' }}>Outcome &amp; Impact</h2>
                  <div style={{ display: 'grid', gap: '10px' }}>
                    {[
                      'Automated registrations & ticketing',
                      'Centralized participant database',
                      'Accurate revenue tracking',
                      'Scalable event operations',
                      'Monetizable per event',
                    ].map((item) => (
                      <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontWeight: 500 }}>
                        <CheckCircle2 size={18} color="#1565c0" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card" style={{ background: '#071530', color: '#ffffff', display: 'grid', gap: '12px', alignContent: 'center' }}>
                  <ShieldCheck size={30} color="#38bdf8" />
                  <h3>Need Campus Onboarding Support?</h3>
                  <p style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>
                    Contact our platform support team for college event setup, payment testing, and
                    organizer onboarding.
                  </p>
                  <a
                    href="tel:+91123456789"
                    className="btn btn-primary"
                    style={{ textDecoration: 'none', justifyContent: 'center' }}
                  >
                    <Phone size={16} /> +91 123456789
                  </a>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'participant' && (
          <ParticipantDashboard
            user={user}
            onOpenAuth={() => setShowAuth(true)}
            onGoHome={() => setActiveTab('home')}
          />
        )}

        {activeTab === 'scanner' && <QRScannerPanel />}

        {activeTab === 'admin' && user?.role === 'admin' && (
          <AdminDashboard onEventsUpdated={loadEvents} />
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-grid">
            <div>
              <strong style={{ fontSize: '1.1rem', color: '#ffffff' }}>EventFlow SaaS</strong>
              <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginTop: '4px' }}>
                Automated College Event Registration, Razorpay Test Ticketing &amp; QR Attendance.
              </p>
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Support Contact</div>
              <a
                href="tel:+91123456789"
                style={{ color: '#38bdf8', fontWeight: 700, textDecoration: 'none', fontSize: '1.02rem' }}
              >
                +91 123456789
              </a>
            </div>
          </div>
          <div style={{ paddingTop: '16px', fontSize: '0.82rem', color: '#64748b' }}>
            © {new Date().getFullYear()} EventFlow Campus Ticketing Platform.
          </div>
        </div>
      </footer>

      {showAuth && (
        <AuthModal onClose={() => setShowAuth(false)} onAuthSuccess={(u) => setUser(u)} />
      )}

      {bookingEvent && (
        <BookingCheckoutModal
          event={bookingEvent}
          user={user}
          onClose={() => setBookingEvent(null)}
          onCompleted={loadEvents}
        />
      )}
    </div>
  );
}
