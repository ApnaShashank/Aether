import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/config';

const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalUsers: 0, activeToday: 0, totalRecords: 0 });
  const [recentUsers, setRecentUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [usersRes, attRes] = await Promise.all([
          api.get('/auth/users'),
          api.get('/attendance/all'),
        ]);
        const today = new Date().toISOString().split('T')[0];
        const activeToday = attRes.data.filter(a => a.createdAt?.startsWith(today)).length;
        setStats({
          totalUsers: usersRes.data.length,
          activeToday,
          totalRecords: attRes.data.length,
        });
        setRecentUsers(usersRes.data.slice(-5).reverse());
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const roleColor = (role) => {
    const r = role?.toLowerCase();
    if (r === 'admin') return { bg: 'rgba(255,107,107,0.1)', color: '#ff6b6b', border: 'rgba(255,107,107,0.2)' };
    if (r === 'manager') return { bg: 'rgba(255,184,116,0.1)', color: '#ffb874', border: 'rgba(255,184,116,0.2)' };
    return { bg: 'rgba(178,197,255,0.1)', color: '#b2c5ff', border: 'rgba(178,197,255,0.2)' };
  };

  return (
    <DashboardLayout title="Admin Overview">
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        {[
          { label: 'Total Users', value: stats.totalUsers, sub: 'registered accounts', icon: 'people' },
          { label: 'Active Today', value: stats.activeToday, sub: 'punched in today', icon: 'how_to_reg' },
          { label: 'Total Records', value: stats.totalRecords, sub: 'attendance entries', icon: 'database' },
        ].map(stat => (
          <div key={stat.label} className="stat-card" style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
            <div style={{
              width: 38, height: 38, borderRadius: 8,
              background: 'rgba(178,197,255,0.08)',
              border: '1px solid rgba(178,197,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              <span className="material-symbols-outlined" style={{ color: '#b2c5ff' }}>{stat.icon}</span>
            </div>
            <div>
              <div className="label" style={{ marginBottom: 6 }}>{stat.label}</div>
              <div style={{ color: '#e2e8f0', fontSize: 26, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace', lineHeight: 1 }}>
                {loading ? '—' : stat.value}
              </div>
              <div style={{ color: '#334155', fontSize: 12, marginTop: 4 }}>{stat.sub}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 12 }}>
        {/* Recent Users */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: 0 }}>Recent Users</h2>
            <a href="/team" style={{ color: '#b2c5ff', fontSize: 12, textDecoration: 'none' }}>View all →</a>
          </div>
          <div className="divider" />

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '10px 24px', gap: 12 }}>
            {['Name', 'Employee ID', 'Department', 'Role'].map(h => (
              <div key={h} className="label">{h}</div>
            ))}
          </div>
          <div className="divider" />

          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#334155', fontSize: 13 }}>Loading...</div>
          ) : (
            recentUsers.map(u => {
              const rc = roleColor(u.role);
              return (
                <div key={u._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', padding: '13px 24px', gap: 12, alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: '50%',
                      background: 'rgba(178,197,255,0.08)',
                      border: '1px solid rgba(178,197,255,0.15)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 600, color: '#b2c5ff',
                    }}>
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>{u.name}</div>
                  </div>
                  <div style={{ color: '#475569', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>{u.employeeId}</div>
                  <div style={{ color: '#475569', fontSize: 12 }}>{u.department || '—'}</div>
                  <div>
                    <span style={{
                      display: 'inline-flex', padding: '2px 8px', borderRadius: 99,
                      fontSize: 11, fontWeight: 500,
                      background: rc.bg, color: rc.color, border: `1px solid ${rc.border}`,
                    }}>
                      {u.role}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="card">
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '0 0 16px' }}>System Status</h2>
            {[
              { label: 'Database', status: 'Connected', ok: true },
              { label: 'Auth Service', status: 'Online', ok: true },
              { label: 'API Server', status: 'Running', ok: true },
            ].map(item => (
              <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                <span style={{ color: '#64748b', fontSize: 13 }}>{item.label}</span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: item.ok ? '#4ade80' : '#ff6b6b' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: item.ok ? '#4ade80' : '#ff6b6b' }} />
                  {item.status}
                </span>
              </div>
            ))}
          </div>

          <div className="card">
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: '0 0 14px' }}>Quick Links</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <a href="/team" style={{ textDecoration: 'none' }}>
                <button className="btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13 }}>
                  <span className="material-symbols-outlined">people</span> Team Directory
                </button>
              </a>
              <a href="/verification" style={{ textDecoration: 'none' }}>
                <button className="btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13 }}>
                  <span className="material-symbols-outlined">verified</span> Attendance Verification
                </button>
              </a>
              <a href="/reports" style={{ textDecoration: 'none' }}>
                <button className="btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13 }}>
                  <span className="material-symbols-outlined">bar_chart</span> Reports & Export
                </button>
              </a>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
