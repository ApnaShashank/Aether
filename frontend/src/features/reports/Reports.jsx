import React, { useEffect, useState } from 'react';
import api from '../../api/config';
import DashboardLayout from '../../components/layout/DashboardLayout';

const Reports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await api.get('/attendance/all');
        setReports(response.data);
      } catch (error) {
        console.error("Error fetching reports", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  const downloadCSV = () => {
    const headers = ["Name", "Employee ID", "Punch In", "Punch Out", "Hours", "Status", "Verification"];
    const rows = reports.map(r => [
      r.userId?.name || 'Unknown',
      r.userId?.employeeId || 'N/A',
      r.punchIn?.time ? new Date(r.punchIn.time).toLocaleString() : 'N/A',
      r.punchOut?.time ? new Date(r.punchOut.time).toLocaleString() : 'N/A',
      r.totalHours || '0',
      r.status || 'N/A',
      r.verificationStatus || 'Pending'
    ]);
    
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "attendance_report.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <DashboardLayout title="System Reports">
      <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '20px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h3 style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0', margin: 0 }}>Attendance Log</h3>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>All system attendance records</p>
          </div>
          <button onClick={downloadCSV} className="btn-primary" style={{ padding: '8px 16px', fontSize: 13 }}>
            <span className="material-symbols-outlined">download</span>
            Export CSV
          </button>
        </div>

        <div className="divider" />

        <div style={{ overflowX: 'auto' }}>
          <div style={{ minWidth: 800 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1.5fr 1.5fr 1fr 1fr', padding: '12px 24px', gap: 16 }}>
              {['Employee', 'Punch In', 'Punch Out', 'Duration', 'Verification', 'Status'].map(h => (
                <div key={h} className="label">{h}</div>
              ))}
            </div>
            <div className="divider" />
            
            {loading ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#475569', fontSize: 14 }}>Loading logs...</div>
            ) : reports.length === 0 ? (
              <div style={{ padding: 40, textAlign: 'center', color: '#475569', fontSize: 14 }}>No records found.</div>
            ) : (
              reports.map(r => (
                <div key={r._id} className="table-row" style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr 1.5fr 1.5fr 1fr 1fr', padding: '14px 24px', gap: 16, alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'rgba(178,197,255,0.05)', border: '1px solid rgba(178,197,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#b2c5ff', fontSize: 12, fontWeight: 600 }}>
                      {r.userId?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div>
                      <div style={{ color: '#e2e8f0', fontSize: 13, fontWeight: 500 }}>{r.userId?.name || 'Unknown'}</div>
                      <div style={{ color: '#475569', fontSize: 11, marginTop: 1 }}>{r.userId?.employeeId || 'N/A'}</div>
                    </div>
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                    {r.punchIn?.time ? new Date(r.punchIn.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </div>
                  <div style={{ color: '#94a3b8', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}>
                    {r.punchOut?.time ? new Date(r.punchOut.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '--:--'}
                  </div>
                  <div style={{ color: '#cbd5e1', fontSize: 13, fontFamily: 'JetBrains Mono, monospace' }}>
                    {r.totalHours || '0.0'}h
                  </div>
                  <div>
                    <span className={`badge ${r.verificationStatus === 'Valid' ? 'badge-green' : r.verificationStatus === 'Invalid' ? 'badge-red' : 'badge-orange'}`}>
                      {r.verificationStatus || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <span className={`badge ${r.status === 'Completed' ? 'badge-blue' : 'badge-gray'}`}>
                      {r.status || 'Unknown'}
                    </span>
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

export default Reports;
