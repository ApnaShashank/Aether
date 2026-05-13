import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './features/auth/Login';
import Register from './features/auth/Register';
import AdminDashboard from './features/dashboard/AdminDashboard';
import ManagerDashboard from './features/dashboard/ManagerDashboard';
import EmployeeDashboard from './features/dashboard/EmployeeDashboard';
import LiveAttendance from './features/attendance/LiveAttendance';
import AttendanceVerification from './features/attendance/AttendanceVerification';
import Reports from './features/reports/Reports';
import Team from './features/team/Team';
import AuthGuard from './components/common/AuthGuard';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route 
          path="/admin" 
          element={<AuthGuard allowedRoles={['Admin']}><AdminDashboard /></AuthGuard>} 
        />
        <Route 
          path="/manager" 
          element={<AuthGuard allowedRoles={['Manager', 'Admin']}><ManagerDashboard /></AuthGuard>} 
        />
        <Route 
          path="/employee" 
          element={<AuthGuard allowedRoles={['Employee', 'Manager', 'Admin']}><EmployeeDashboard /></AuthGuard>} 
        />
        <Route 
          path="/attendance" 
          element={<AuthGuard><LiveAttendance /></AuthGuard>} 
        />
        <Route 
          path="/verification" 
          element={<AuthGuard allowedRoles={['Manager', 'Admin']}><AttendanceVerification /></AuthGuard>} 
        />
        <Route 
          path="/reports" 
          element={<AuthGuard><Reports /></AuthGuard>} 
        />
        <Route 
          path="/team" 
          element={<AuthGuard allowedRoles={['Manager', 'Admin']}><Team /></AuthGuard>} 
        />

        <Route path="/" element={<Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;
