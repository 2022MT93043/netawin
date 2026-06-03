import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types';

interface ProtectedRouteProps {
  children: React.ReactNode;
  /** Pass a single required role. Shorthand for allowedRoles={[role]}. */
  requiredRole?: UserRole;
  /** Pass an array of roles that may access the route. */
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
  allowedRoles,
}) => {
  const resolved = requiredRole ? [requiredRole] : allowedRoles;
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    // Redirect to login but save the current location for post-login redirect
    return <Navigate to="/auth/login" state={{ from: location }} replace />;
  }

  // Check role-based access
  if (resolved && !resolved.includes(user.role)) {
    // Redirect to dashboard for insufficient permissions
    return <Navigate to="/dashboard" replace />;
  }

  // Handle KYC check for Candidates (SUPER_ADMIN/platform admins generally bypass this check)
  const isPlatformAdmin = user.role === 'SUPER_ADMIN';
  
  if (!isPlatformAdmin && user.role === 'CANDIDATE' && user.kycStatus !== 'APPROVED') {
    // Redirect to registration status UI if KYC is not yet approved
    return <Navigate to="/auth/register?kyc=pending" replace />;
  }

  return <>{children}</>;
};