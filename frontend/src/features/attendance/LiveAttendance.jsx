import React, { useState, useRef, useEffect } from 'react';
import Webcam from 'react-webcam';
import { useDispatch, useSelector } from 'react-redux';
import { punchIn, punchOut } from '../../store/slices/attendanceSlice';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { useNavigate } from 'react-router-dom';

const LiveAttendance = () => {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [cameraReady, setCameraReady] = useState(false);
  const webcamRef = useRef(null);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { currentSession, loading } = useSelector((state) => state.attendance);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (err) => {
          setError("Location access denied. Please enable GPS to proceed.");
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  }, []);

  const handlePunch = async () => {
    if (!location) return alert("Waiting for location data...");
    if (!webcamRef.current) return alert("Camera not ready.");

    const selfie = webcamRef.current.getScreenshot();
    if (!selfie) return alert("Could not capture photo.");

    const punchData = {
      userId: user.id,
      selfie,
      location,
    };

    try {
      if (currentSession) {
        await dispatch(punchOut(punchData)).unwrap();
      } else {
        await dispatch(punchIn(punchData)).unwrap();
      }
      const role = user?.role?.toLowerCase();
      navigate(role === 'admin' ? '/admin' : role === 'manager' ? '/manager' : '/employee');
    } catch (err) {
      alert(err || "Punch action failed.");
    }
  };

  return (
    <DashboardLayout title="Live Verification">
      <div style={{ maxWidth: 500, margin: '0 auto' }}>
        <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
          <div style={{ padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, color: '#e2e8f0', margin: 0 }}>Face Verification</h2>
            <p style={{ fontSize: 12, color: '#475569', marginTop: 4 }}>Position your face within the frame.</p>
          </div>

          <div style={{ position: 'relative', background: '#000', aspectRatio: '1', overflow: 'hidden' }}>
            <Webcam
              audio={false}
              ref={webcamRef}
              screenshotFormat="image/jpeg"
              onUserMedia={() => setCameraReady(true)}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            
            {!cameraReady && (
              <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#475569', fontSize: 13, background: '#0a0a0f' }}>
                Initializing camera...
              </div>
            )}

            {/* Overlay indicators */}
            <div style={{ position: 'absolute', top: 16, right: 16 }}>
              {cameraReady && (
                <div className="badge badge-green" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', padding: '4px 10px' }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80', animation: 'pulse 2s infinite' }} />
                  Live
                </div>
              )}
            </div>

            <div style={{ position: 'absolute', bottom: 16, left: 16, right: 16 }}>
              <div className="badge badge-gray" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(8px)', width: 'fit-content' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 14 }}>location_on</span>
                {location ? `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}` : 'Fetching GPS...'}
              </div>
            </div>
          </div>

          <div style={{ padding: 24 }}>
            {error && (
              <div style={{ background: 'rgba(255,107,107,0.08)', border: '1px solid rgba(255,107,107,0.2)', color: '#ff6b6b', padding: '12px', borderRadius: 8, fontSize: 13, marginBottom: 20 }}>
                {error}
              </div>
            )}

            <button 
              className={currentSession ? 'btn-danger' : 'btn-primary'}
              style={{ width: '100%', justifyContent: 'center', padding: '14px' }}
              onClick={handlePunch}
              disabled={loading || !cameraReady || !location}
            >
              <span className="material-symbols-outlined">
                {currentSession ? 'logout' : 'fingerprint'}
              </span>
              {loading ? 'Processing...' : currentSession ? 'Verify & Punch Out' : 'Verify & Punch In'}
            </button>
            
            <p style={{ textAlign: 'center', color: '#475569', fontSize: 12, marginTop: 16 }}>
              Biometric and geolocation data will be securely logged.
            </p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default LiveAttendance;
