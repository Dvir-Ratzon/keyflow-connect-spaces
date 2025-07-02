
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
    
    // רק כאשר יש session או כאשר סיימנו לבדוק - נסמן שהטעינה הושלמה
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

  const resetLoadingState = useCallback(() => {
    console.log('🔄 useAuthState - Resetting loading state');
    setLoading(true);
    setAuthChecked(false);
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
    resetLoadingState,
  };
};
