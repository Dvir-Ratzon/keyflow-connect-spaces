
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
  const { user, profile, loading, authChecked } = useAuth();
  const location = useLocation();

  console.log('🛡️ ProtectedRoute check:', {
    authChecked,
    loading,
    hasUser: !!user,
    hasProfile: !!profile,
    profileRole: profile?.role,
    requiredRole,
    currentPath: location.pathname
  });

  // Critical: Wait for both auth check AND loading completion
  // This prevents premature redirects during session restoration
  if (!authChecked || loading) {
    console.log('⏳ ProtectedRoute: Waiting for auth initialization...');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingOverlay isLoading={true} message="טוען מערכת...">
          <div className="w-64 h-32"></div>
        </LoadingOverlay>
      </div>
    );
  }

  // Only redirect after auth is fully checked
  if (!user || !profile) {
    console.log('❌ ProtectedRoute: No authenticated user, determining redirect...');
    
    // Determine fallback based on current path or required role
    let redirectPath = fallbackPath;
    
    if (!redirectPath) {
      // If we're on a contractor route or need contractor role, go to contractor login
      if (location.pathname.includes('/contractor') || requiredRole === 'contractor') {
        redirectPath = '/login-contractor';
      } else {
        // Default to tenant auth page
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
