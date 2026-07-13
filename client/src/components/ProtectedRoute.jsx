import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const user = userStr ? JSON.parse(userStr) : null;

  if (!token || !user) {
    // Not logged in
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Role not authorized, redirect to their home dashboard
    if (user.role === 'admin') {
      return <Navigate to="/ahome" replace />;
    } else if (user.role === 'driver') {
      return <Navigate to="/dhome" replace />;
    } else {
      return <Navigate to="/uhome" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
