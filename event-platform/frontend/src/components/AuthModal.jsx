import { useState } from 'react';
import { Lock, UserPlus, X } from 'lucide-react';
import { api, setToken } from '../services/api';

export default function AuthModal({ onClose, onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    college: '',
    phone: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data =
        mode === 'login'
          ? await api.login({ email: form.email, password: form.password })
          : await api.register(form);
      setToken(data.token);
      onAuthSuccess(data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const quickFill = (email, password) => {
    setMode('login');
    setForm((prev) => ({ ...prev, email, password }));
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Account Authentication">
      <div className="modal-card">
        <div className="modal-head">
          <h3>{mode === 'login' ? 'Sign In to EventFlow' : 'Create Participant Account'}</h3>
          <button
            type="button"
            onClick={onClose}
            style={{ background: 'transparent', border: 'none', color: '#fff', cursor: 'pointer' }}
          >
            <X size={20} />
          </button>
        </div>

        <div className="modal-body" style={{ display: 'grid', gap: '14px' }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`pill ${mode === 'login' ? 'active' : ''}`}
              onClick={() => setMode('login')}
            >
              Login
            </button>
            <button
              type="button"
              className={`pill ${mode === 'register' ? 'active' : ''}`}
              onClick={() => setMode('register')}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="badge badge-danger" style={{ padding: '10px 12px', borderRadius: '8px' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '12px' }}>
            {mode === 'register' && (
              <>
                <input
                  className="form-control"
                  placeholder="Full Name *"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
                <input
                  className="form-control"
                  placeholder="College Name *"
                  value={form.college}
                  onChange={(e) => setForm({ ...form, college: e.target.value })}
                  required
                />
                <input
                  className="form-control"
                  placeholder="Phone Number"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </>
            )}

            <input
              type="email"
              className="form-control"
              placeholder="Email Address *"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
            <input
              type="password"
              className="form-control"
              placeholder="Password *"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />

            <button type="submit" className="btn btn-primary" disabled={loading}>
              {mode === 'login' ? <Lock size={16} /> : <UserPlus size={16} />}
              {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <div
            style={{
              background: '#f4f7fb',
              padding: '12px',
              borderRadius: '10px',
              fontSize: '0.82rem',
              display: 'grid',
              gap: '8px',
            }}
          >
            <strong>Demo Accounts (Click to autofill):</strong>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => quickFill('admin@campus.edu', 'Admin@123')}
              >
                Admin Demo
              </button>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => quickFill('student@campus.edu', 'Student@123')}
              >
                Participant Demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
