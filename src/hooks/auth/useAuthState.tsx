
import { useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { Database } from '@/integrations/supabase/types';
import { authLogger } from '@/utils/logger';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useAuthState = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authChecked, setAuthChecked] = useState(false);

  const updateAuthState = (newSession: Session | null) => {
    authLogger.debug('Updating auth state', {
      hasSession: !!newSession,
      userId: newSession?.user?.id,
      expiresAt: newSession?.expires_at
    });

    setSession(newSession);
    setUser(newSession?.user || null);
    
    if (!authChecked) {
      setAuthChecked(true);
      authLogger.debug('Auth check completed');
    }
    
    if (!newSession) {
      setProfile(null);
      authLogger.debug('Cleared profile due to no session');
    }
    
    setLoading(false);
  };

  const clearAuthState = () => {
    authLogger.info('Clearing auth state');
    setUser(null);
    setSession(null);
    setProfile(null);
    setLoading(false);
    setAuthChecked(true);
  };

  const setInitialLoadingComplete = () => {
    authLogger.debug('Setting initial loading complete');
    setLoading(false);
    setAuthChecked(true);
  };

  const updateProfile = (newProfile: Profile | null) => {
    authLogger.debug('Updating profile state', {
      hasProfile: !!newProfile,
      profileId: newProfile?.id,
      role: newProfile?.role
    });
    setProfile(newProfile);
  };

  return {
    user,
    session,
    profile,
    loading,
    authChecked,
    setProfile: updateProfile,
    updateAuthState,
    clearAuthState,
    setInitialLoadingComplete,
  };
};
