
import { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  isPasswordRecovery: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, role: 'contractor' | 'tenant', additionalData?: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const fetchProfile = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching profile:', error);
        return;
      }

      setProfile(data);
    } catch (error) {
      console.error('Error in fetchProfile:', error);
    }
  };
  useEffect(() => {
    // Check for password recovery tokens on initial load
    const currentUrl = window.location.href;
    if (currentUrl.includes('access_token') &&
      (currentUrl.includes('type=recovery') || currentUrl.includes('recovery'))) {
      console.log('🔑 Initial load: Password recovery tokens detected');
      setIsPasswordRecovery(true);
      // Store in localStorage to persist across auth state changes
      localStorage.setItem('keyflow_password_recovery', 'true');
    }

    // Check if we were in password recovery mode from localStorage
    const wasInPasswordRecovery = localStorage.getItem('keyflow_password_recovery') === 'true';
    if (wasInPasswordRecovery) {
      console.log('🔑 Recovering password recovery state from localStorage');
      setIsPasswordRecovery(true);
    }

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('=== AUTH STATE CHANGE ===');
        console.log('Event:', event);
        console.log('Session user ID:', session?.user?.id);
        console.log('Current URL:', window.location.href);
        console.log('URL hash:', window.location.hash);
        console.log('URL search:', window.location.search);
        console.log('isPasswordRecovery flag:', isPasswordRecovery);
        console.log('localStorage password recovery:', localStorage.getItem('keyflow_password_recovery'));
        console.log('========================');

        // Check if URL contains recovery tokens on any auth state change
        const currentUrl = window.location.href;
        if (currentUrl.includes('access_token') &&
          (currentUrl.includes('type=recovery') || currentUrl.includes('recovery'))) {
          console.log('🔑 Recovery tokens detected in URL during auth state change');
          console.log('Current URL:', currentUrl);
          setIsPasswordRecovery(true);
          localStorage.setItem('keyflow_password_recovery', 'true');
          // DON'T REDIRECT HERE - let App.tsx handle it
          console.log('🔄 Setting password recovery flag, letting App.tsx handle routing');
          return;
        }// Reset password recovery state for other events
        if (event !== 'SIGNED_IN' && event !== 'TOKEN_REFRESHED') {
          setIsPasswordRecovery(false);
        }

        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Defer profile fetching to prevent deadlocks
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 100);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    // THEN check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session check:', session?.user?.id);
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const cleanupAuthState = () => {
    localStorage.removeItem('supabase.auth.token');
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
  };

  const signIn = async (email: string, password: string) => {
    try {
      cleanupAuthState();
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('Signout error (expected):', err);
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Sign in error:', error);
        throw error;
      } console.log('Sign in successful:', data.user?.id); if (data.user) {
        // Check if we're in password recovery mode before redirecting
        const currentUrl = window.location.href;
        const isInPasswordRecovery = isPasswordRecovery ||
          localStorage.getItem('keyflow_password_recovery') === 'true';

        if (isInPasswordRecovery ||
          (currentUrl.includes('access_token') &&
            (currentUrl.includes('type=recovery') || currentUrl.includes('recovery')))) {
          console.log('🔑 Not redirecting to home - in password recovery mode');
          console.log('isPasswordRecovery flag:', isPasswordRecovery);
          console.log('localStorage flag:', localStorage.getItem('keyflow_password_recovery'));
          console.log('Current URL:', currentUrl);
          return { error: null };
        }
        console.log('🔄 Redirecting to home page after sign in');
        window.location.href = '/';
      }

      return { error: null };
    } catch (error) {
      console.error('Sign in failed:', error);
      return { error };
    }
  };

  const signUp = async (
    email: string,
    password: string,
    fullName: string,
    role: 'contractor' | 'tenant',
    additionalData?: any
  ) => {
    try {
      cleanupAuthState();

      console.log('Starting signup for:', email, 'with role:', role, 'additionalData:', additionalData);

      // Prepare user metadata
      const userData = {
        full_name: fullName,
        role: role,
        ...additionalData
      };

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: userData
        }
      });

      if (error) {
        console.error('Signup error:', error);
        throw error;
      }

      console.log('Signup successful:', data);
      return { error: null };
    } catch (error) {
      console.error('Signup failed:', error);
      return { error };
    }
  };

  const signOut = async () => {
    try {
      cleanupAuthState();
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('Signout error (expected):', err);
      }
      window.location.href = '/auth';
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };
  const value = {
    user,
    session,
    profile,
    loading,
    isPasswordRecovery,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
