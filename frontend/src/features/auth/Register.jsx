import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../api/config';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', password: '', role: 'Employee', employeeId: '', department: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setFormData({ ...formData, [e.target.id]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/register', formData);
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const fields = [
    { id: 'name', label: 'Full Name', type: 'text', placeholder: 'John Doe' },
    { id: 'email', label: 'Email Address', type: 'email', placeholder: 'john@company.com' },
    { id: 'employeeId', label: 'Employee ID', type: 'text', placeholder: 'EMP-001' },
    { id: 'department', label: 'Department', type: 'text', placeholder: 'Engineering' },
    { id: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
  ];

  return (
    <div style={{
      minHeight: '100vh', background: '#0a0a0f',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 480 }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{
            width: 44, height: 44,
            background: 'rgba(178,197,255,0.1)',
            border: '1px solid rgba(178,197,255,0.2)',
            borderRadius: 10,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 14px',
          }}>
            <span className="material-symbols-outlined" style={{ color: '#b2c5ff', fontSize: 22 }}>lens</span>
          </div>
          <h1 style={{ color: '#e2e8f0', fontSize: 20, fontWeight: 600, margin: 0 }}>Create Account</h1>
          <p style={{ color: '#475569', fontSize: 13, marginTop: 6 }}>Register your employee profile</p>
        </div>

        {/* Card */}
        <div className="card" style={{ padding: 28 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px 20px', marginBottom: 16 }}>
              {fields.map(field => (
                <div key={field.id} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <label className="label" htmlFor={field.id}>{field.label}</label>
                  <input
                    className="input"
                    id={field.id}
                    type={field.type}
                    placeholder={field.placeholder}
                    onChange={handleChange}
                    required
                  />
                </div>
              ))}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <label className="label" htmlFor="role">Role</label>
                <select className="input" id="role" onChange={handleChange} style={{ cursor: 'pointer' }}>
                  <option value="Employee">Employee</option>
                  <option value="Manager">Manager</option>
                  <option value="Admin">Admin</option>
                </select>
              </div>
            </div>

            {error && (
              <div style={{
                background: 'rgba(255,107,107,0.08)',
                border: '1px solid rgba(255,107,107,0.2)',
                borderRadius: 8, padding: '10px 14px',
                color: '#ff6b6b', fontSize: 13, marginBottom: 16,
              }}>
                {error}
              </div>
            )}

            <button
              className="btn-primary" type="submit" disabled={loading}
              style={{ width: '100%', justifyContent: 'center' }}
            >
              {loading ? 'Creating account...' : 'Create Account'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <div className="divider" style={{ marginBottom: 16 }} />
            <p style={{ color: '#475569', fontSize: 13 }}>
              Already registered?{' '}
              <Link to="/login" style={{ color: '#b2c5ff', textDecoration: 'none', fontWeight: 500 }}>Sign In</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
