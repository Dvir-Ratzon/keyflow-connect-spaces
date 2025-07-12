import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { authLogger } from '@/utils/logger';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'contractor' | 'tenant' | 'admin';
  fallbackPath?: string;
}

export const ProtectedRoute = ({ 
  children, 
  requiredRole, 
  fallbackPath 
}: ProtectedRouteProps) => {
  const { user, profile, loading, authChecked } = useAuth();
  const location = useLocation();

  authLogger.debug('ProtectedRoute check', {
    authChecked,
    loading,
    hasUser: !!user,
    hasProfile: !!profile,
    profileRole: profile?.role,
    requiredRole,
    currentPath: location.pathname
  });

  // Show loading while auth is being checked - this prevents blank screens
  if (!authChecked || loading || (user && !profile)) {
    authLogger.debug('ProtectedRoute: Showing loading state');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingOverlay isLoading={true} message="טוען מערכת...">
          <div className="w-64 h-32 bg-white rounded-lg shadow-sm"></div>
        </LoadingOverlay>
      </div>
    );
  }

  // Redirect to login if not authenticated (only after authChecked and loading=false)
  if (authChecked && !loading && (!user || !profile)) {
    authLogger.warn('ProtectedRoute: No authenticated user, redirecting');
    let redirectPath = fallbackPath;
    if (!redirectPath) {
      if (location.pathname.includes('/contractor') || requiredRole === 'contractor') {
        redirectPath = '/login-contractor';
      } else {
        redirectPath = '/auth';
      }
    }
    authLogger.info('ProtectedRoute: Redirecting to login', { redirectPath });
    return <Navigate to={redirectPath} replace />;
  }

  // Role validation if required
  if (requiredRole && profile.role !== requiredRole) {
    authLogger.warn('ProtectedRoute: Wrong role, redirecting to appropriate dashboard', {
      requiredRole,
      userRole: profile.role
    });
    const redirectPath = profile.role === 'contractor' ? '/contractor' : 
                        profile.role === 'admin' ? '/admin' : '/tenant';
    return <Navigate to={redirectPath} replace />;
  }

  authLogger.debug('ProtectedRoute: Access granted');
  return <>{children}</>;
};

// Specific role-based components for cleaner usage
export const TenantProtectedRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="tenant" fallbackPath="/auth">
    {children}
  </ProtectedRoute>
);

export const ContractorProtectedRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="contractor" fallbackPath="/login-contractor">
    {children}
  </ProtectedRoute>
);

export const AdminProtectedRoute = ({ children }: { children: ReactNode }) => (
  <ProtectedRoute requiredRole="admin">
    {children}
  </ProtectedRoute>
);
