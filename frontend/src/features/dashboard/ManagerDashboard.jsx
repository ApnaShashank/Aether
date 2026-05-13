import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/config';

const ManagerDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [teamAttendance, setTeamAttendance] = useState([]);
  const [otRequests, setOtRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const fetch = async () => {
      try {
        const [attRes, otRes] = await Promise.all([
          api.get('/attendance/all'),
          api.get(`/overtime?role=Manager&userId=${user.id}`)
        ]);
        setTeamAttendance(attRes.data);
        setOtRequests(otRes.data);
      } catch (e) { console.error(e); }
      finally { setLoading(false); }
    };
    fetch();
  }, [user]);

  const handleOTStatus = async (id, status) => {
    try {
      await api.patch('/overtime/status', { overtimeId: id, status, managedBy: user.id });
      setOtRequests(prev => prev.map(r => r._id === id ? { ...r, status } : r));
    } catch { alert('Error updating OT status'); }
  };

  const activeNow = (Array.isArray(teamAttendance) ? teamAttendance : []).filter(a => !a.punchOut?.time).length;
  const pendingOT = (Array.isArray(otRequests) ? otRequests : []).filter(r => r.status === 'Pending').length;
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = (Array.isArray(teamAttendance) ? teamAttendance : []).filter(a => a.createdAt?.startsWith(today));

  return (
    <DashboardLayout title="Manager Dashboard">
      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Active Now</div>
          <div style={{ color: '#e2e8f0', fontSize: 28, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>{activeNow}</div>
          <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>employees punched in</div>
        </div>
        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Today's Attendance</div>
          <div style={{ color: '#e2e8f0', fontSize: 28, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>{todayAttendance.length}</div>
          <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>records today</div>
        </div>
        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Pending OT</div>
          <div style={{ color: pendingOT > 0 ? '#ffb874' : '#e2e8f0', fontSize: 28, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
            {pendingOT}
          </div>
          <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>requests awaiting review</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 12 }}>
        {/* Team Attendance Table */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 16px' }}>
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: 0 }}>Team Attendance</h2>
            <p style={{ color: '#334155', fontSize: 12, marginTop: 4 }}>Today's records</p>
          </div>
          <div className="divider" />

          {loading ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#334155', fontSize: 13 }}>Loading...</div>
          ) : teamAttendance.length === 0 ? (
            <div style={{ padding: 32, textAlign: 'center', color: '#334155', fontSize: 13 }}>No attendance records found.</div>
          ) : (
            <>
              <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 80px', padding: '10px 24px', gap: 12 }}>
                {['Employee', 'Punch In', 'Punch Out', 'Status', 'Action'].map(h => (
                  <div key={h} className="label">{h}</div>
                ))}
              </div>
              <div className="divider" />
              {teamAttendance.slice(0, 8).map(record => (
                <div key={record._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 80px', padding: '12px 24px', gap: 12, alignItems: 'center' }}>
                  <div style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>
                    {record.userId?.name || '—'}
                  </div>
                  <div style={{ color: '#64748b', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                    {record.punchIn?.time ? new Date(record.punchIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </div>
                  <div style={{ color: '#64748b', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                    {record.punchOut?.time ? new Date(record.punchOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
                  </div>
                  <div>
                    {!record.punchOut?.time
                      ? <span className="badge badge-green">Active</span>
                      : <span className="badge badge-gray">Done</span>
                    }
                  </div>
                  <div>
                    <a href="/verification" style={{ color: '#b2c5ff', fontSize: 12, textDecoration: 'none' }}>Verify</a>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        {/* OT Requests Panel */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 16px' }}>
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: 0 }}>OT Requests</h2>
            <p style={{ color: '#334155', fontSize: 12, marginTop: 4 }}>Pending approval</p>
          </div>
          <div className="divider" />

          <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 8 }}>
            {(Array.isArray(otRequests) ? otRequests : []).filter(r => r.status === 'Pending').length === 0 ? (
              <div style={{ padding: '24px 0', textAlign: 'center', color: '#334155', fontSize: 13 }}>
                No pending requests
              </div>
            ) : (
              otRequests.filter(r => r.status === 'Pending').map(req => (
                <div key={req._id} className="card-sm">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                    <div>
                      <div style={{ color: '#cbd5e1', fontSize: 13, fontWeight: 500 }}>{req.userId?.name || 'Unknown'}</div>
                      <div style={{ color: '#b2c5ff', fontSize: 12, marginTop: 2, fontFamily: 'JetBrains Mono, monospace' }}>{req.hours}h overtime</div>
                    </div>
                  </div>
                  <p style={{ color: '#475569', fontSize: 12, marginBottom: 12, lineHeight: 1.5 }}>"{req.reason}"</p>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button className="btn-danger" style={{ flex: 1, justifyContent: 'center', padding: '7px 12px', fontSize: 12 }} onClick={() => handleOTStatus(req._id, 'Rejected')}>
                      Reject
                    </button>
                    <button className="btn-success" style={{ flex: 1, justifyContent: 'center', padding: '7px 12px', fontSize: 12 }} onClick={() => handleOTStatus(req._id, 'Approved')}>
                      Approve
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ManagerDashboard;
