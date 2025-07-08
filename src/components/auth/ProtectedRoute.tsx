
import { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';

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
  const { user, profile, loading, authChecked, isSigningOut } = useAuth();
  const location = useLocation();

  console.log('🛡️ ProtectedRoute check:', {
    authChecked,
    loading,
    hasUser: !!user,
    hasProfile: !!profile,
    profileRole: profile?.role,
    requiredRole,
    currentPath: location.pathname,
    isSigningOut
  });

  // Show loading during sign out process - don't redirect
  if (isSigningOut) {
    console.log('🚪 ProtectedRoute: Sign out in progress, showing loading...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingOverlay isLoading={true} message="מתנתק...">
          <div className="w-64 h-32 bg-white rounded-lg shadow-sm"></div>
        </LoadingOverlay>
      </div>
    );
  }

  // Show loading while auth is being checked - this prevents blank screens
  if (!authChecked || loading || (user && !profile)) {
    console.log('⏳ ProtectedRoute: Showing loading state...');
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
    console.log('❌ ProtectedRoute: No authenticated user, redirecting...');
    let redirectPath = fallbackPath;
    if (!redirectPath) {
      if (location.pathname.includes('/contractor') || requiredRole === 'contractor') {
        redirectPath = '/login-contractor';
      } else {
        redirectPath = '/auth';
      }
    }
    console.log('🔄 ProtectedRoute: Redirecting to:', redirectPath);
    return <Navigate to={redirectPath} replace />;
  }

  // Role validation if required
  if (requiredRole && profile.role !== requiredRole) {
    console.log('🔄 ProtectedRoute: Wrong role, redirecting to appropriate dashboard');
    const redirectPath = profile.role === 'contractor' ? '/contractor' : 
                        profile.role === 'admin' ? '/admin' : '/tenant';
    return <Navigate to={redirectPath} replace />;
  }

  console.log('✅ ProtectedRoute: Access granted');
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
