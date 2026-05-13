import React, { useEffect, useState } from 'react';
import api from '../../api/config';
import DashboardLayout from '../../components/layout/DashboardLayout';

const AttendanceVerification = () => {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllAttendance = async () => {
      try {
        const response = await api.get('/attendance/all');
        setRecords(response.data);
      } catch (error) {
        console.error("Error fetching attendance", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllAttendance();
  }, []);

  const handleVerify = async (id, status) => {
    try {
      await api.patch(`/attendance/verify/${id}`, { status });
      setRecords(prev => prev.map(r => r._id === id ? { ...r, verificationStatus: status } : r));
    } catch (error) {
      alert("Error updating verification status");
    }
  };

  return (
    <DashboardLayout title="Verification Queue">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16 }}>
        {records.map((record) => (
          <div key={record._id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {/* Selfie Frame */}
            <div style={{ position: 'relative', height: 240, background: '#0a0a0f' }}>
              {record.punchIn?.selfie ? (
                <img src={record.punchIn.selfie} alt="Selfie" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1e293b' }}>
                   <span className="material-symbols-outlined" style={{ fontSize: 40 }}>no_photography</span>
                </div>
              )}
              <div style={{ position: 'absolute', top: 12, right: 12 }}>
                <span className={`badge ${record.verificationStatus === 'Valid' ? 'badge-green' : record.verificationStatus === 'Invalid' ? 'badge-red' : 'badge-orange'}`}>
                  {record.verificationStatus}
                </span>
              </div>
            </div>

            <div style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div>
                  <h4 style={{ color: '#e2e8f0', fontSize: 15, fontWeight: 600, margin: 0 }}>{record.userId?.name || 'Unknown'}</h4>
                  <p style={{ color: '#475569', fontSize: 12, marginTop: 4 }}>ID: {record.userId?.employeeId || 'N/A'}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ color: '#94a3b8', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                    {record.punchIn?.time ? new Date(record.punchIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                  </div>
                  <div style={{ color: '#475569', fontSize: 11, marginTop: 2 }}>
                    {record.punchIn?.time ? new Date(record.punchIn.time).toLocaleDateString() : 'N/A'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: 12, marginBottom: 20 }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>location_on</span>
                {record.punchIn?.location?.latitude?.toFixed(4) || '0.0000'}, {record.punchIn?.location?.longitude?.toFixed(4) || '0.0000'}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <button 
                  onClick={() => handleVerify(record._id, 'Invalid')}
                  className="btn-danger"
                  style={{ justifyContent: 'center' }}
                  disabled={record.verificationStatus === 'Invalid'}
                >
                  <span className="material-symbols-outlined">close</span>
                  Reject
                </button>
                <button 
                  onClick={() => handleVerify(record._id, 'Valid')}
                  className="btn-success"
                  style={{ justifyContent: 'center' }}
                  disabled={record.verificationStatus === 'Valid'}
                >
                  <span className="material-symbols-outlined">check</span>
                  Approve
                </button>
              </div>
            </div>
          </div>
        ))}
        
        {records.length === 0 && !loading && (
          <div style={{ gridColumn: '1/-1', padding: '60px 0', textAlign: 'center', border: '1px dashed rgba(255,255,255,0.05)', borderRadius: 12 }}>
             <span className="material-symbols-outlined" style={{ fontSize: 48, color: '#1e293b', marginBottom: 16 }}>done_all</span>
             <p style={{ color: '#475569', fontSize: 14 }}>Queue is empty. No records to verify.</p>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default AttendanceVerification;
