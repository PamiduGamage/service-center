import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({
  children,
  allowedRoles = [],
  fallback = '/customer/login',
}) => {
  const { token, user } = useContext(AuthContext);

  if (!token) {
    return <Navigate to={fallback} replace />;
  }

  if (allowedRoles.length && !allowedRoles.includes(user?.role)) {
    const redirectPath = user?.role === 'CUSTOMER' ? '/customer/profile' : '/admin/dashboard';
    return <Navigate to={redirectPath} replace />;
  }

  return children;
};

export default ProtectedRoute;
