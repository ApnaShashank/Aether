import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAttendance } from '../../store/slices/attendanceSlice';
import DashboardLayout from '../../components/layout/DashboardLayout';
import api from '../../api/config';

const EmployeeDashboard = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { records = [], currentSession } = useSelector((state) => state.attendance);
  const [isOTModalOpen, setIsOTModalOpen] = useState(false);
  const [otHours, setOtHours] = useState('');
  const [otReason, setOtReason] = useState('');

  useEffect(() => {
    if (user) dispatch(fetchAttendance(user.id));
  }, [user, dispatch]);

  const weeklyHours = (Array.isArray(records) ? records : [])
    .filter(r => (new Date() - new Date(r.createdAt)) / 86400000 <= 7)
    .reduce((acc, r) => acc + (r.totalHours || 0), 0)
    .toFixed(1);

  const handleOTRequest = async (e) => {
    e.preventDefault();
    if (!currentSession) return alert('You need an active session to request overtime.');
    try {
      await api.post('/overtime/request', {
        userId: user.id, attendanceId: currentSession._id, hours: otHours, reason: otReason
      });
      alert('Overtime request submitted!');
      setIsOTModalOpen(false);
      setOtHours(''); setOtReason('');
    } catch { alert('Error submitting request'); }
  };

  const today = new Date().toISOString().split('T')[0];
  const todayRecord = records.find(r => r.createdAt?.startsWith(today));

  return (
    <DashboardLayout title="My Dashboard">
      {/* Top Stats Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Status</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 8, height: 8, borderRadius: '50%',
              background: currentSession ? '#4ade80' : '#334155',
              boxShadow: currentSession ? '0 0 8px rgba(74,222,128,0.5)' : 'none'
            }} />
            <span style={{ color: '#e2e8f0', fontSize: 15, fontWeight: 500 }}>
              {currentSession ? 'Active Shift' : 'Off Duty'}
            </span>
          </div>
        </div>

        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Weekly Hours</div>
          <div style={{ color: '#e2e8f0', fontSize: 24, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
            {weeklyHours}<span style={{ color: '#334155', fontSize: 14, fontWeight: 400 }}>h</span>
          </div>
          <div style={{ marginTop: 8, height: 3, background: '#1a1a24', borderRadius: 2, overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${Math.min((weeklyHours / 40) * 100, 100)}%`, background: '#b2c5ff', borderRadius: 2 }} />
          </div>
        </div>

        <div className="stat-card">
          <div className="label" style={{ marginBottom: 10 }}>Total Records</div>
          <div style={{ color: '#e2e8f0', fontSize: 24, fontWeight: 600, fontFamily: 'JetBrains Mono, monospace' }}>
            {records.length}
          </div>
          <div style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>attendance entries</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 12 }}>
        {/* Recent Activity */}
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ color: '#e2e8f0', fontSize: 14, fontWeight: 600, margin: 0 }}>Recent Activity</h2>
            <Link to="/reports" style={{ color: '#b2c5ff', fontSize: 12, textDecoration: 'none' }}>View all →</Link>
          </div>
          <div className="divider" />

          {records.length === 0 ? (
            <div style={{ padding: 40, textAlign: 'center', color: '#334155', fontSize: 13 }}>
              No attendance records yet. Punch in to get started.
            </div>
          ) : (
            <div>
              {/* Table header */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px', padding: '12px 24px', gap: 16 }}>
                {['Date', 'Punch In', 'Punch Out', 'Hours'].map(h => (
                  <div key={h} className="label">{h}</div>
                ))}
              </div>
              <div className="divider" />
              {records.slice(0, 7).map(record => (
                <div key={record._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 80px', padding: '13px 24px', gap: 16, alignItems: 'center' }}>
                  <div style={{ color: '#cbd5e1', fontSize: 13 }}>
                    {new Date(record.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                    {new Date(record.punchIn?.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                    {record.punchOut?.time ? new Date(record.punchOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : (
                      <span className="badge badge-green">Active</span>
                    )}
                  </div>
                  <div style={{ color: '#e2e8f0', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                    {record.totalHours ?? '—'}h
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {/* Quick Action */}
          <div className="card" style={{ textAlign: 'center', padding: 28 }}>
            <div className="label" style={{ marginBottom: 16 }}>Punch Action</div>
            <Link to="/attendance">
              <div style={{
                width: 72, height: 72, borderRadius: '50%',
                background: currentSession ? 'rgba(74,222,128,0.08)' : 'rgba(178,197,255,0.08)',
                border: `1px solid ${currentSession ? 'rgba(74,222,128,0.25)' : 'rgba(178,197,255,0.25)'}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                margin: '0 auto 16px', cursor: 'pointer', transition: 'all 0.2s',
              }}>
                <span className="material-symbols-outlined" style={{
                  fontSize: 30, color: currentSession ? '#4ade80' : '#b2c5ff'
                }}>
                  {currentSession ? 'logout' : 'fingerprint'}
                </span>
              </div>
            </Link>
            <Link to="/attendance" style={{ textDecoration: 'none' }}>
              <button className={currentSession ? 'btn-success' : 'btn-primary'} style={{ width: '100%', justifyContent: 'center' }}>
                {currentSession ? 'Punch Out' : 'Punch In'}
              </button>
            </Link>
            {currentSession && (
              <div style={{ marginTop: 12, color: '#475569', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                Since {new Date(currentSession.punchIn?.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </div>
            )}
          </div>

          {/* OT Request */}
          <div className="card">
            <div className="label" style={{ marginBottom: 12 }}>Overtime</div>
            <p style={{ color: '#475569', fontSize: 13, marginBottom: 14 }}>
              Request overtime approval from your manager.
            </p>
            <button
              className="btn-ghost"
              style={{ width: '100%', justifyContent: 'center' }}
              onClick={() => setIsOTModalOpen(true)}
            >
              <span className="material-symbols-outlined">more_time</span>
              Request OT
            </button>
          </div>
        </div>
      </div>

      {/* OT Modal */}
      {isOTModalOpen && (
        <div className="modal-backdrop">
          <div className="card" style={{ width: '100%', maxWidth: 400 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ color: '#e2e8f0', fontSize: 16, fontWeight: 600, margin: 0 }}>Request Overtime</h3>
              <button onClick={() => setIsOTModalOpen(false)} style={{ background: 'none', border: 'none', color: '#475569', cursor: 'pointer', padding: 4 }}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleOTRequest} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 8 }}>Hours</label>
                <input className="input" type="number" step="0.5" min="0.5" max="12" placeholder="e.g. 2.5" value={otHours} onChange={e => setOtHours(e.target.value)} required />
              </div>
              <div>
                <label className="label" style={{ display: 'block', marginBottom: 8 }}>Reason</label>
                <textarea className="input" rows={3} placeholder="Describe why overtime is needed..." value={otReason} onChange={e => setOtReason(e.target.value)} required style={{ resize: 'vertical' }} />
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" className="btn-ghost" style={{ flex: 1, justifyContent: 'center' }} onClick={() => setIsOTModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1, justifyContent: 'center' }}>Submit</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default EmployeeDashboard;
