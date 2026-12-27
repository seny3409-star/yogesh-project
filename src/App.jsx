import { useEffect, useMemo, useState } from 'react';
import {
  Award,
  Calendar,
  CalendarCog,
  CheckCircle2,
  CloudUpload,
  Code2,
  CreditCard,
  Database,
  Flag,
  Layers,
  MapPin,
  PieChart,
  Puzzle,
  QrCode,
  Search,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Target,
  Ticket,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  BRAND_INFO,
  CORE_FEATURES,
  INITIAL_EVENTS,
  INITIAL_REGISTRATIONS,
  OUTCOMES,
  SKILLS_GAINED,
  TECH_STACK,
  VALUE_PILLARS,
} from './data/initialData';
import Navbar from './components/Navbar';
import BookingModal from './components/BookingModal';
import TicketsView from './components/TicketsView';
import ScannerView from './components/ScannerView';
import DashboardView from './components/DashboardView';

const ICON_MAP = {
  CalendarCog,
  UserPlus,
  Ticket,
  ShieldCheck,
  UsersCheck: Users,
  PieChart,
  UserCheck,
  Shield,
  Users,
  TrendingUp,
  Code2,
  Server,
  Database,
  Puzzle,
  CreditCard,
  QrCode,
  Settings,
  CloudUpload,
};

const STORAGE_EVENTS_KEY = 'atitech_events_v1';
const STORAGE_REGS_KEY = 'atitech_registrations_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState('events');
  const [events, setEvents] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_EVENTS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_EVENTS;
    } catch {
      return INITIAL_EVENTS;
    }
  });
  const [registrations, setRegistrations] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REGS_KEY);
      return saved ? JSON.parse(saved) : INITIAL_REGISTRATIONS;
    } catch {
      return INITIAL_REGISTRATIONS;
    }
  });

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [bookingEvent, setBookingEvent] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_EVENTS_KEY, JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem(STORAGE_REGS_KEY, JSON.stringify(registrations));
  }, [registrations]);

  const categories = ['All', 'Hackathon', 'Workshop', 'Technical', 'Cultural'];

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      const matchesCat = selectedCategory === 'All' || evt.category === selectedCategory;
      const q = searchQuery.toLowerCase();
      const matchesSearch =
        evt.title.toLowerCase().includes(q) ||
        evt.venue.toLowerCase().includes(q) ||
        evt.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [events, selectedCategory, searchQuery]);

  const handleConfirmBooking = (newTicket) => {
    setRegistrations((prev) => [newTicket, ...prev]);
    setEvents((prev) =>
      prev.map((evt) =>
        evt.id === newTicket.eventId
          ? { ...evt, registered: Math.min(evt.capacity, evt.registered + newTicket.quantity) }
          : evt
      )
    );
  };

  const handleCheckIn = (ticketId) => {
    const now = new Date().toLocaleString();
    setRegistrations((prev) =>
      prev.map((r) =>
        r.ticketId === ticketId ? { ...r, checkedIn: true, checkedInAt: now } : r
      )
    );
  };

  const handleCreateEvent = (evt) => {
    setEvents((prev) => [evt, ...prev]);
  };

  const handleDeleteEvent = (eventId) => {
    setEvents((prev) => prev.filter((e) => e.id !== eventId));
  };

  const handleResetDemoData = () => {
    setEvents(INITIAL_EVENTS);
    setRegistrations(INITIAL_REGISTRATIONS);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar
        activeTab={activeTab}
        onTabChange={setActiveTab}
        ticketCount={registrations.length}
      />

      <main style={{ flex: 1 }}>
        {activeTab === 'events' && (
          <>
            {/* Hero Section */}
            <section className="hero">
              <div className="hero-circuit-overlay" />
              <div className="container hero-grid">
                <div>
                  <div className="option-pill">
                    <span className="option-num">{BRAND_INFO.optionBadge}</span>
                    <span>{BRAND_INFO.optionTitle}</span>
                  </div>
                  <h1>Automate College Event Registrations, Ticketing &amp; QR Attendance</h1>
                  <p className="hero-lead">
                    A unified campus event platform built with React, CSS, Razorpay (Test Mode)
                    checkout, and real-time QR ticket validation.
                  </p>
                  <div className="hero-actions">
                    <a href="#upcoming-events" className="btn btn-primary">
                      <Ticket size={18} /> Explore &amp; Book Events
                    </a>
                    <button
                      type="button"
                      className="btn btn-outline-light"
                      onClick={() => setActiveTab('scanner')}
                    >
                      <QrCode size={18} /> Try QR Scanner
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-light"
                      onClick={() => setActiveTab('dashboard')}
                    >
                      Organizer Portal
                    </button>
                  </div>
                </div>

                <div className="hero-brief-card">
                  <div className="brief-row">
                    <div className="hex-icon">
                      <Search size={20} />
                    </div>
                    <div>
                      <div className="brief-label">PROBLEM OVERVIEW</div>
                      <p className="brief-text">{BRAND_INFO.problemOverview}</p>
                    </div>
                  </div>
                  <div className="brief-row">
                    <div className="hex-icon">
                      <Flag size={20} />
                    </div>
                    <div>
                      <div className="brief-label">OBJECTIVE</div>
                      <p className="brief-text">{BRAND_INFO.objective}</p>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* 4 Value Pillars Strip */}
            <section className="pillars-strip" aria-label="Platform Value Pillars">
              <div className="container pillars-grid">
                {VALUE_PILLARS.map((pillar) => {
                  const Icon = ICON_MAP[pillar.icon] || ShieldCheck;
                  return (
                    <div key={pillar.title} className="pillar-item">
                      <Icon size={20} className="pillar-icon" />
                      <span>{pillar.title}</span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Upcoming College Events */}
            <section id="upcoming-events" className="section">
              <div className="container">
                <div className="section-head">
                  <div className="section-title-wrap">
                    <div className="hex-icon">
                      <Calendar size={22} />
                    </div>
                    <div>
                      <h2 className="section-title">Upcoming Campus Events</h2>
                      <p className="section-sub">
                        Book your seat online and receive an instant scannable QR e-ticket.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="filter-bar">
                  <div className="category-pills">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`pill-btn ${selectedCategory === cat ? 'active' : ''}`}
                        onClick={() => setSelectedCategory(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="search-input-wrap">
                    <Search size={16} />
                    <input
                      type="text"
                      className="search-input"
                      placeholder="Search events or venues..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </div>
                </div>

                <div className="events-grid">
                  {filteredEvents.map((evt) => {
                    const pct = Math.min(100, Math.round((evt.registered / evt.capacity) * 100));
                    const isFull = evt.registered >= evt.capacity;

                    return (
                      <article key={evt.id} className="event-card">
                        <div className="event-card-top">
                          <span className="event-cat-badge">{evt.category}</span>
                          <span className="event-price-tag">
                            {evt.price === 0 ? 'FREE' : `₹${evt.price}`}
                          </span>
                        </div>

                        <div className="event-card-body">
                          <h3>{evt.title}</h3>
                          <p className="event-desc">{evt.description}</p>

                          <div className="event-meta">
                            <div className="event-meta-row">
                              <Calendar size={14} />
                              <span>
                                {evt.date} • {evt.time}
                              </span>
                            </div>
                            <div className="event-meta-row">
                              <MapPin size={14} />
                              <span>{evt.venue}</span>
                            </div>
                          </div>

                          <div className="seat-bar-wrap">
                            <div className="seat-bar-labels">
                              <span>Seats Filled</span>
                              <span>
                                {evt.registered} / {evt.capacity}
                              </span>
                            </div>
                            <div className="seat-bar-track">
                              <div className="seat-bar-fill" style={{ width: `${pct}%` }} />
                            </div>
                          </div>
                        </div>

                        <div className="event-card-foot">
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ width: '100%' }}
                            disabled={isFull}
                            onClick={() => setBookingEvent(evt)}
                          >
                            <Ticket size={16} />
                            {isFull ? 'Sold Out' : 'Register & Book Ticket'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* 6 Core Platform Modules */}
            <section className="section section-alt">
              <div className="container">
                <div className="section-head">
                  <div className="section-title-wrap">
                    <div className="hex-icon">
                      <Layers size={22} />
                    </div>
                    <div>
                      <h2 className="section-title">Platform Capabilities</h2>
                      <p className="section-sub">
                        End-to-end automation from online registration to gate analytics.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="features-grid">
                  {CORE_FEATURES.map((feat) => {
                    const Icon = ICON_MAP[feat.icon] || Layers;
                    return (
                      <div key={feat.id} className="feature-card">
                        <div className="feature-icon-box">
                          <Icon size={22} />
                        </div>
                        <div>
                          <h4>{feat.title}</h4>
                          <p>{feat.description}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Tech Stack, Skills Gained & Outcome & Impact */}
            <section className="section">
              <div className="container architecture-grid">
                <div>
                  <div className="section-head" style={{ marginBottom: '20px' }}>
                    <div className="section-title-wrap">
                      <div className="hex-icon">
                        <Layers size={22} />
                      </div>
                      <div>
                        <h2 className="section-title">Tech Stack</h2>
                        <p className="section-sub">Modern full-stack architecture</p>
                      </div>
                    </div>
                  </div>

                  <div className="timeline-list">
                    {TECH_STACK.map((item) => {
                      const Icon = ICON_MAP[item.icon] || Code2;
                      return (
                        <div key={item.layer} className="timeline-item">
                          <span className="timeline-dot" />
                          <div
                            className="feature-icon-box"
                            style={{ color: item.color, borderColor: '#dbe4f0' }}
                          >
                            <Icon size={20} />
                          </div>
                          <div>
                            <strong style={{ color: '#0a1938' }}>{item.layer}:</strong>{' '}
                            <span style={{ color: '#334155' }}>{item.value}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="section-head" style={{ marginBottom: '20px' }}>
                    <div className="section-title-wrap">
                      <div className="hex-icon">
                        <Award size={22} />
                      </div>
                      <div>
                        <h2 className="section-title">Skills Gained</h2>
                        <p className="section-sub">Core engineering competencies</p>
                      </div>
                    </div>
                  </div>

                  <div className="skills-grid">
                    {SKILLS_GAINED.map((skill) => {
                      const Icon = ICON_MAP[skill.icon] || Settings;
                      return (
                        <div key={skill.title} className="skill-chip">
                          <Icon size={20} color="#1565c0" />
                          <span>{skill.title}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="section-head" style={{ marginBottom: '14px' }}>
                    <div className="section-title-wrap">
                      <div className="hex-icon">
                        <Target size={22} />
                      </div>
                      <div>
                        <h2 className="section-title">Outcome &amp; Impact</h2>
                      </div>
                    </div>
                  </div>

                  <div className="panel">
                    <ul className="outcome-list">
                      {OUTCOMES.map((item) => (
                        <li key={item}>
                          <CheckCircle2 size={18} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}

        {activeTab === 'tickets' && (
          <TicketsView
            registrations={registrations}
            onGoToEvents={() => setActiveTab('events')}
          />
        )}

        {activeTab === 'scanner' && (
          <ScannerView registrations={registrations} onCheckIn={handleCheckIn} />
        )}

        {activeTab === 'dashboard' && (
          <DashboardView
            events={events}
            registrations={registrations}
            onCreateEvent={handleCreateEvent}
            onDeleteEvent={handleDeleteEvent}
            onResetDemoData={handleResetDemoData}
          />
        )}
      </main>

      <footer className="footer">
        <div className="container footer-main">
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#ffffff' }}>
              {BRAND_INFO.company}
            </div>
            <div style={{ fontSize: '0.84rem', color: '#94a3b8' }}>
              {BRAND_INFO.optionTitle}
            </div>
          </div>
          <div style={{ fontSize: '0.88rem', color: '#e2e8f0' }}>
            Support:{' '}
            <a
              href={`tel:${BRAND_INFO.phone.replace(/\s+/g, '')}`}
              style={{ color: '#38bdf8', fontWeight: 700, textDecoration: 'none' }}
            >
              {BRAND_INFO.phone}
            </a>
          </div>
        </div>
        <div className="footer-bottom">
          <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
            <span>© {new Date().getFullYear()} {BRAND_INFO.company}. All rights reserved.</span>
            <span style={{ color: '#38bdf8', fontWeight: 700, letterSpacing: '0.06em' }}>
              {BRAND_INFO.tagline}
            </span>
          </div>
        </div>
      </footer>

      {bookingEvent && (
        <BookingModal
          event={bookingEvent}
          onClose={() => setBookingEvent(null)}
          onConfirmBooking={handleConfirmBooking}
        />
      )}
    </div>
  );
}
