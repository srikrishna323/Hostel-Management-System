import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const [form, setForm] = useState({
    name: '', email: '', password: '', role: 'student',
    studentId: '', phone: '', course: '', year: '', gender: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const set = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg)', padding: 20,
    }}>
      <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
        <div style={{ position: 'absolute', top: '-20%', left: '-10%', width: 600, height: 600, background: 'radial-gradient(circle, rgba(108,99,255,0.08) 0%, transparent 70%)', borderRadius: '50%' }} />
      </div>

      <div style={{ width: '100%', maxWidth: 560, position: 'relative', zIndex: 1, padding: '20px 0' }}>
        <div style={{ textAlign: 'center', marginBottom: 28 }}>
          <div style={{ width: 56, height: 56, background: 'linear-gradient(135deg, var(--accent), var(--accent2))', borderRadius: 16, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, marginBottom: 12, boxShadow: '0 8px 32px rgba(108,99,255,0.4)' }}>🏛️</div>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 800 }}>Create Account</h1>
          <p style={{ color: 'var(--text2)', fontSize: 14, marginTop: 4 }}>Join the hostel management system</p>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 28, boxShadow: 'var(--shadow-lg)' }}>
          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Role selector */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
              {['student', 'admin'].map(r => (
                <button
                  key={r}
                  type="button"
                  onClick={() => set('role', r)}
                  style={{
                    flex: 1, padding: '10px', borderRadius: 10,
                    border: `1px solid ${form.role === r ? 'var(--accent)' : 'var(--border)'}`,
                    background: form.role === r ? 'rgba(108,99,255,0.15)' : 'var(--surface2)',
                    color: form.role === r ? 'var(--accent)' : 'var(--text2)',
                    fontWeight: form.role === r ? 600 : 400,
                    cursor: 'pointer', fontSize: 14, textTransform: 'capitalize',
                    transition: 'all 0.15s'
                  }}
                >
                  {r === 'student' ? '🎓 Student' : '🛡️ Admin'}
                </button>
              ))}
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input className="form-input" placeholder="John Doe" value={form.name} onChange={e => set('name', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Email *</label>
                <input className="form-input" type="email" placeholder="email@example.com" value={form.email} onChange={e => set('email', e.target.value)} required />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label className="form-label">Password *</label>
                <input className="form-input" type="password" placeholder="Min 6 characters" value={form.password} onChange={e => set('password', e.target.value)} required minLength={6} />
              </div>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" placeholder="+91 9999999999" value={form.phone} onChange={e => set('phone', e.target.value)} />
              </div>
            </div>

            {form.role === 'student' && (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Student ID</label>
                    <input className="form-input" placeholder="e.g. S2024001" value={form.studentId} onChange={e => set('studentId', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Gender</label>
                    <select className="form-input" value={form.gender} onChange={e => set('gender', e.target.value)}>
                      <option value="">Select gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Course</label>
                    <input className="form-input" placeholder="e.g. B.Tech CSE" value={form.course} onChange={e => set('course', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year</label>
                    <select className="form-input" value={form.year} onChange={e => set('year', e.target.value)}>
                      <option value="">Select year</option>
                      {[1,2,3,4].map(y => <option key={y} value={y}>Year {y}</option>)}
                    </select>
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px', fontSize: 15, marginTop: 4 }}
              disabled={loading}
            >
              {loading ? '⏳ Creating account...' : '→ Create Account'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text2)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--accent)', fontWeight: 600 }}>Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
