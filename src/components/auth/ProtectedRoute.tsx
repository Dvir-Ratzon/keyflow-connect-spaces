
import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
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
  fallbackPath = '/auth' 
}: ProtectedRouteProps) => {
  const { user, profile, loading, authChecked } = useAuth();

  console.log('🛡️ ProtectedRoute check:', {
    authChecked,
    loading,
    hasUser: !!user,
    hasProfile: !!profile,
    profileRole: profile?.role,
    requiredRole
  });

  // המערכת צריכה לחכות עד שבדיקת האימות תושלם במלואה
  // נציג טעינה רק אם עדיין לא בדקנו את מצב האימות
  if (!authChecked || loading) {
    console.log('⏳ ProtectedRoute: Auth still loading, showing spinner');
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingOverlay isLoading={true} message="טוען...">
          <div className="w-64 h-32"></div>
        </LoadingOverlay>
      </div>
    );
  }

  // רק אחרי שווידאנו שבדיקת האימות הושלמה - נבדוק אם המשתמש מחובר
  if (!user || !profile) {
    console.log('❌ ProtectedRoute: No user/profile after auth check completed, redirecting to:', fallbackPath);
    return <Navigate to={fallbackPath} replace />;
  }

  // Role validation if required
  if (requiredRole && profile.role !== requiredRole) {
    console.log('🔄 ProtectedRoute: Role mismatch, redirecting based on actual role');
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
