
import { useMemo } from 'react';
import { useAuth } from '@/hooks/useAuth';

export const useOptimizedAuth = () => {
  const auth = useAuth();
  
  // Memoize derived auth state to prevent unnecessary re-renders
  const authState = useMemo(() => ({
    isAuthenticated: !!auth.user,
    isContractor: auth.profile?.role === 'contractor',
    isTenant: auth.profile?.role === 'tenant',
    isAdmin: auth.profile?.role === 'admin',
    userId: auth.user?.id,
    userEmail: auth.user?.email,
    profile: auth.profile,
    loading: auth.loading
  }), [auth.user, auth.profile, auth.loading]);

  return {
    ...auth,
    ...authState
  };
};
