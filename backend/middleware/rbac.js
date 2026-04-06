// Role-based access control middleware
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.userRole) {
      return res.status(401).json({ success: false, message: 'User role not found' });
    }

    if (!allowedRoles.includes(req.userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${allowedRoles.join(', ')}`,
      });
    }

    next();
  };
};

// Specific role shortcuts for convenience
export const adminOnly = authorize('ADMIN');
export const staffOnly = authorize('ADMIN', 'SERVICE_ADVISOR', 'TECHNICIAN');
export const technicianOnly = authorize('TECHNICIAN');
export const advisorOnly = authorize('SERVICE_ADVISOR');
export const customerOnly = authorize('CUSTOMER');
