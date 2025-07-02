
import { useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  const updateAuthState = useCallback((newSession: Session | null) => {
    console.log('🔄 useAuthState - Updating auth state:', {
      hasSession: !!newSession,
      userId: newSession?.user?.id
    });
    
    setSession(newSession);
    setUser(newSession?.user ?? null);
    setLoading(false);
    setAuthChecked(true);
  }, []);

  const clearAuthState = useCallback(() => {
    console.log('🧹 useAuthState - Clearing auth state');
    setUser(null);
    setSession(null);
    setProfile(null);
    setLoading(false);
    setAuthChecked(true);
  }, []);

  const setInitialLoadingComplete = useCallback(() => {
    console.log('✅ useAuthState - Initial loading complete, no session found');
    setLoading(false);
    setAuthChecked(true);
  }, []);

  return {
    user,
    session,
    profile,
    loading,
    authChecked,
    setProfile,
    updateAuthState,
    clearAuthState,
    setInitialLoadingComplete,
  };
};
