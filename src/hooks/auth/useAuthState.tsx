
import { useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

const LOGOUT_FLAG_KEY = 'keyflow_logout_in_progress';

export const useAuthState = () => {
  // Check if logout is in progress from localStorage on initialization
  const initialSignOutState = localStorage.getItem(LOGOUT_FLAG_KEY) === 'true';
  
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(initialSignOutState);

  const updateAuthState = useCallback((newSession: Session | null) => {
    console.log('🔄 useAuthState - Updating auth state:', {
      hasSession: !!newSession,
      userId: newSession?.user?.id,
      isSigningOut
    });
    
    setSession(newSession);
    setUser(newSession?.user ?? null);
    setLoading(false);
    setAuthChecked(true);
  }, [isSigningOut]);

  const clearAuthState = useCallback(() => {
    console.log('🧹 useAuthState - Clearing auth state');
    setUser(null);
    setSession(null);
    setProfile(null);
    setLoading(false);
    setAuthChecked(true);
    // Don't clear isSigningOut here - let the signOut process handle it
  }, []);

  const setInitialLoadingComplete = useCallback(() => {
    console.log('✅ useAuthState - Initial loading complete, no session found');
    setLoading(false);
    setAuthChecked(true);
  }, []);

  const startSignOut = useCallback((userRole?: 'contractor' | 'tenant' | 'admin') => {
    console.log('🚪 useAuthState - Starting sign out process for role:', userRole);
    setIsSigningOut(true);
    
    // Save logout state to localStorage with role info
    localStorage.setItem(LOGOUT_FLAG_KEY, 'true');
    if (userRole) {
      localStorage.setItem(`${LOGOUT_FLAG_KEY}_role`, userRole);
    }
  }, []);

  const completeSignOut = useCallback(() => {
    console.log('✅ useAuthState - Sign out process completed');
    setIsSigningOut(false);
    
    // Clear logout flags from localStorage
    localStorage.removeItem(LOGOUT_FLAG_KEY);
    localStorage.removeItem(`${LOGOUT_FLAG_KEY}_role`);
  }, []);

  const getLogoutTargetRole = useCallback(() => {
    return localStorage.getItem(`${LOGOUT_FLAG_KEY}_role`) as 'contractor' | 'tenant' | 'admin' | null;
  }, []);

  return {
    user,
    session,
    profile,
    loading,
    authChecked,
    isSigningOut,
    setProfile,
    updateAuthState,
    clearAuthState,
    setInitialLoadingComplete,
    startSignOut,
    completeSignOut,
    getLogoutTargetRole,
  };
};
