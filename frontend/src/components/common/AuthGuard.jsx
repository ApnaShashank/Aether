import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';

const AuthGuard = ({ children, allowedRoles }) => {
  const { user, token } = useSelector((state) => state.auth);
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.some(role => role.toLowerCase() === user?.role?.toLowerCase())) {
    // If not authorized, send back to their respective dashboard
    const userRole = user?.role?.toLowerCase();
    const redirectPath = userRole === 'admin' ? '/admin' : userRole === 'manager' ? '/manager' : '/employee';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default AuthGuard;
