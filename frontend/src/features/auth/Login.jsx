import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../../store/slices/authSlice';

const Login = () => {
  const [corporateId, setCorporateId] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (user) {
      const role = user.role?.toLowerCase();
      if (role === 'admin') navigate('/admin');
      else if (role === 'manager') navigate('/manager');
      else navigate('/employee');
    }
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(loginUser({ corporateId, password }));
  };

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0f',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 400 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 44, height: 44,
            background: 'rgba(178,197,255,0.1)',
            border: '1px solid rgba(178,197,255,0.2)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 16px',
          }}>
            <span className="material-symbols-outlined" style={{ color: '#b2c5ff', fontSize: 22 }}>lens</span>
          </div>
          <h1 style={{ color: '#e2e8f0', fontSize: 22, fontWeight: 600, margin: 0 }}>Aether HR</h1>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 6 }}>Sign in to your account</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 28 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label className="label" style={{ display: 'block', marginBottom: 8 }}>Corporate ID or Email</label>
              <input
                className="input"
                type="text"
                placeholder="EMP-001 or admin@aether.com"
                value={corporateId}
                onChange={(e) => setCorporateId(e.target.value)}
                required
              />
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <label className="label">Password</label>
                <a href="#" style={{ color: '#b2c5ff', fontSize: 12, textDecoration: 'none' }}>Forgot?</a>
              </div>
              <input
                className="input"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <div style={{
                background: 'rgba(255,107,107,0.08)',
                border: '1px solid rgba(255,107,107,0.2)',
                borderRadius: 8,
                padding: '10px 14px',
                color: '#ff6b6b',
                fontSize: 13,
              }}>
                {error}
              </div>
            )}

            <button className="btn-primary" type="submit" disabled={loading} style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <div className="divider" style={{ marginBottom: 16 }} />
            <p style={{ color: '#475569', fontSize: 13 }}>
              Don't have an account?{' '}
              <Link to="/register" style={{ color: '#b2c5ff', textDecoration: 'none', fontWeight: 500 }}>Register</Link>
            </p>
          </div>
        </div>

        <p style={{ textAlign: 'center', color: '#1e293b', fontSize: 12, marginTop: 24, fontFamily: 'JetBrains Mono, monospace' }}>
          AETHER HR • SECURE PORTAL
        </p>
      </div>
    </div>
  );
};

export default Login;
