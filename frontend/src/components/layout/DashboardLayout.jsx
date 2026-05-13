import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useLocation } from 'react-router-dom';
import { logout } from '../../store/slices/authSlice';

const navItems = [
  { label: 'Dashboard', icon: 'grid_view', paths: ['/admin', '/manager', '/employee'] },
  { label: 'Attendance', icon: 'fingerprint', path: '/attendance' },
  { label: 'Reports', icon: 'bar_chart', path: '/reports' },
];

const managerItems = [
  { label: 'Team', icon: 'people', path: '/team' },
  { label: 'Verification', icon: 'verified', path: '/verification' },
];

const DashboardLayout = ({ children, title }) => {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const dispatch = useDispatch();

  const role = user?.role?.toLowerCase();
  const dashPath = role === 'admin' ? '/admin' : role === 'manager' ? '/manager' : '/employee';

  const isActive = (item) => {
    if (item.paths) return item.paths.includes(location.pathname);
    return location.pathname === item.path;
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0a0a0f' }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        minHeight: '100vh',
        background: '#0d0d14',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 12px',
        position: 'fixed',
        top: 0,
        left: 0,
        bottom: 0,
        zIndex: 50,
      }}>
        {/* Logo */}
        <div style={{ padding: '0 8px 28px', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 30, height: 30,
            background: 'rgba(178,197,255,0.12)',
            border: '1px solid rgba(178,197,255,0.2)',
            borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <span className="material-symbols-outlined" style={{ color: '#b2c5ff', fontSize: 16 }}>lens</span>
          </div>
          <div>
            <div style={{ color: '#e2e8f0', fontWeight: 600, fontSize: 14 }}>Aether HR</div>
            <div style={{ color: '#334155', fontSize: 10, letterSpacing: '0.05em' }}>ENTERPRISE</div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div className="label" style={{ padding: '0 8px', marginBottom: 8 }}>Main</div>
          {navItems.map(item => (
            <Link
              key={item.label}
              to={item.paths ? dashPath : item.path}
              className={`nav-item ${isActive(item) ? 'active' : ''}`}
            >
              <span className="material-symbols-outlined">{item.icon}</span>
              {item.label}
            </Link>
          ))}

          {(role === 'manager' || role === 'admin') && (
            <>
              <div className="label" style={{ padding: '16px 8px 8px' }}>Management</div>
              {managerItems.map(item => (
                <Link
                  key={item.label}
                  to={item.path}
                  className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
                >
                  <span className="material-symbols-outlined">{item.icon}</span>
                  {item.label}
                </Link>
              ))}
            </>
          )}
        </nav>

        {/* User + Logout */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 16 }}>
          <div style={{ padding: '0 8px 12px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'rgba(178,197,255,0.1)',
              border: '1px solid rgba(178,197,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 12, fontWeight: 600, color: '#b2c5ff',
            }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <div style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>{user?.name}</div>
              <div style={{ color: '#334155', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em' }}>{user?.role}</div>
            </div>
          </div>
          <button
            onClick={() => dispatch(logout())}
            className="nav-item"
            style={{ width: '100%', border: 'none', background: 'none' }}
          >
            <span className="material-symbols-outlined">logout</span>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main */}
      <main style={{ flex: 1, marginLeft: 220, padding: '32px 36px', minHeight: '100vh' }}>
        {/* Header */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 20, fontWeight: 600, color: '#e2e8f0', margin: 0 }}>{title}</h1>
          <p style={{ color: '#334155', fontSize: 12, marginTop: 4, fontFamily: 'JetBrains Mono, monospace' }}>
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        {children}
      </main>
    </div>
  );
};

export default DashboardLayout;
