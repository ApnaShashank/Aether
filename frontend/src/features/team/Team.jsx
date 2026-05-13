import React, { useEffect, useState } from 'react';
import api from '../../api/config';
import DashboardLayout from '../../components/layout/DashboardLayout';

const Team = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await api.get('/auth/users');
        setUsers(response.data);
      } catch (error) {
        console.error("Error fetching users", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, []);

  return (
    <DashboardLayout title="Team Directory">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
        {users.map(user => (
          <div key={user._id} className="card" style={{ padding: 20, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: 'rgba(178,197,255,0.06)',
              border: '1px solid rgba(178,197,255,0.12)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, fontWeight: 600, color: '#b2c5ff',
              flexShrink: 0
            }}>
              {user.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.name}
              </div>
              <div style={{ color: '#475569', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: 2 }}>
                {user.role} • {user.department || 'General'}
              </div>
              <div style={{ color: '#64748b', fontSize: 12, marginTop: 6, fontFamily: 'JetBrains Mono, monospace' }}>
                {user.employeeId}
              </div>
            </div>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: user.role === 'Admin' ? '#ff6b6b' : user.role === 'Manager' ? '#ffb874' : '#4ade80',
              opacity: 0.6
            }} />
          </div>
        ))}

        {loading && [1, 2, 3, 4, 5, 6].map(i => (
          <div key={i} className="card" style={{ padding: 20, opacity: 0.5, animation: 'pulse 2s infinite' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#1a1a24' }} />
              <div style={{ flex: 1 }}>
                <div style={{ height: 14, width: '70%', background: '#1a1a24', borderRadius: 4 }} />
                <div style={{ height: 10, width: '40%', background: '#1a1a24', borderRadius: 4, marginTop: 8 }} />
              </div>
            </div>
          </div>
        ))}

        {users.length === 0 && !loading && (
          <div style={{ gridColumn: '1/-1', padding: '60px 0', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: 12 }}>
             <p style={{ color: '#475569', fontSize: 14 }}>No team members found.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Team;
