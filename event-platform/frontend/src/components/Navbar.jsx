import { useState } from 'react';
import { Calendar, LayoutDashboard, LogIn, LogOut, Menu, QrCode, Ticket, X } from 'lucide-react';

export default function Navbar({ activeTab, onTabChange, user, onOpenAuth, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: 'home', label: 'Events & Overview', icon: Calendar },
    { id: 'participant', label: 'My Tickets', icon: Ticket },
    { id: 'scanner', label: 'QR Scanner', icon: QrCode },
    ...(user?.role === 'admin'
      ? [{ id: 'admin', label: 'Admin Dashboard', icon: LayoutDashboard }]
      : []),
  ];

  const selectTab = (id) => {
    onTabChange(id);
    setMobileOpen(false);
  };

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <div className="brand" onClick={() => selectTab('home')} role="button" tabIndex={0}>
          <div className="brand-mark">EF</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.08rem', lineHeight: 1.1 }}>EventFlow</div>
            <div style={{ fontSize: '0.7rem', color: '#7dd3fc', fontWeight: 600 }}>
              CAMPUS TICKETING SAAS
            </div>
          </div>
        </div>

        <button
          type="button"
          className="mobile-toggle"
          aria-label="Toggle menu"
          onClick={() => setMobileOpen((p) => !p)}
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
                onClick={() => selectTab(item.id)}
              >
                <Icon size={16} />
                {item.label}
              </button>
            );
          })}
        </div>

        <div className="nav-auth">
          {user ? (
            <>
              <span className="user-pill">
                {user.name} ({user.role})
              </span>
              <button type="button" className="btn btn-light-outline btn-sm" onClick={onLogout}>
                <LogOut size={14} /> Logout
              </button>
            </>
          ) : (
            <button type="button" className="btn btn-primary btn-sm" onClick={onOpenAuth}>
              <LogIn size={14} /> Sign In
            </button>
          )}
        </div>
      </div>
    </nav>
  );
}
