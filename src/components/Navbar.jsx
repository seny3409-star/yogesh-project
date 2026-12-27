import { useState } from 'react';
import {
  Calendar,
  LayoutDashboard,
  Menu,
  Phone,
  QrCode,
  Ticket,
  X,
} from 'lucide-react';
import { BRAND_INFO } from '../data/initialData';

export default function Navbar({ activeTab, onTabChange, ticketCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'events', label: 'Events & Overview', icon: Calendar },
    { id: 'tickets', label: 'My Tickets', icon: Ticket, badge: ticketCount },
    { id: 'scanner', label: 'QR Validation', icon: QrCode },
    { id: 'dashboard', label: 'Organizer Portal', icon: LayoutDashboard },
  ];

  const handleSelect = (id) => {
    onTabChange(id);
    setMobileOpen(false);
  };

  return (
    <header>
      <div className="top-ribbon">
        <div className="container top-ribbon-inner">
          <a href={`tel:${BRAND_INFO.phone.replace(/\s+/g, '')}`} className="top-phone">
            <Phone size={14} />
            <span>{BRAND_INFO.phone}</span>
          </a>
          <div className="top-tagline">{BRAND_INFO.tagline}</div>
        </div>
      </div>

      <nav className="navbar" aria-label="Primary Navigation">
        <div className="container navbar-inner">
          <div
            className="brand-lockup"
            role="button"
            tabIndex={0}
            onClick={() => handleSelect('events')}
            onKeyDown={(e) => e.key === 'Enter' && handleSelect('events')}
          >
            <div className="brand-emblem">A</div>
            <div>
              <div className="brand-text-main">{BRAND_INFO.company}</div>
              <div className="brand-text-sub">{BRAND_INFO.subtitle}</div>
            </div>
          </div>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className={`nav-links ${mobileOpen ? 'open' : ''}`}>
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-btn ${activeTab === item.id ? 'active' : ''}`}
                  onClick={() => handleSelect(item.id)}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span className="nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </header>
  );
}
