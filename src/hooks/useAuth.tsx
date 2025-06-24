
import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  authChecked: boolean;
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
  const [authChecked, setAuthChecked] = useState(false);

  const fetchProfile = useCallback(async (userId: string, retryCount = 0) => {
    try {
      console.log('fetchProfile - Attempting to fetch profile for user:', userId, 'retry:', retryCount);
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('fetchProfile - Error fetching profile:', error);
        
        // Retry up to 3 times for transient errors
        if (retryCount < 3 && (error.code === 'PGRST116' || error.message.includes('timeout'))) {
          console.log('fetchProfile - Retrying profile fetch in 1 second...');
          setTimeout(() => {
            fetchProfile(userId, retryCount + 1);
          }, 1000);
          return;
        }
        
        return;
      }

      if (data) {
        console.log('fetchProfile - Profile loaded successfully:', data);
        console.log('fetchProfile - Profile role:', data.role);
        setProfile(data);
      } else {
        console.warn('fetchProfile - No profile data returned for user:', userId);
      }
    } catch (error) {
      console.error('fetchProfile - Exception in fetchProfile:', error);
      
      // Retry for network errors
      if (retryCount < 3) {
        console.log('fetchProfile - Retrying profile fetch due to exception...');
        setTimeout(() => {
          fetchProfile(userId, retryCount + 1);
        }, 1000);
      }
    }
  }, []);

  const handleTokenExpiry = useCallback(async () => {
    console.log('Token expired, signing out user');
    try {
      await supabase.auth.signOut();
      toast.error('תקופת ההתחברות פגה. אנא התחבר מחדש.');
      window.location.href = '/auth';
    } catch (error) {
      console.error('Error handling token expiry:', error);
      window.location.href = '/auth';
    }
  }, []);

  useEffect(() => {
    let refreshTimer: NodeJS.Timeout;

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.id);
        
        // Clear any existing refresh timer
        if (refreshTimer) {
          clearTimeout(refreshTimer);
        }
        
        setSession(session);
        setUser(session?.user ?? null);

        if (session?.user) {
          // Check if token is expired
          const now = Math.floor(Date.now() / 1000);
          if (session.expires_at && session.expires_at < now) {
            handleTokenExpiry();
            return;
          }

          // Set up token refresh timer
          if (session.expires_at) {
            const refreshTime = (session.expires_at - now - 300) * 1000; // Refresh 5 minutes before expiry
            if (refreshTime > 0) {
              refreshTimer = setTimeout(async () => {
                try {
                  const { data, error } = await supabase.auth.refreshSession();
                  if (error) {
                    console.error('Token refresh failed:', error);
                    handleTokenExpiry();
                  }
                } catch (error) {
                  console.error('Token refresh error:', error);
                  handleTokenExpiry();
                }
              }, refreshTime);
            }
          }

          // Wait a bit before fetching profile to ensure user is fully authenticated
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 200);
        } else {
          setProfile(null);
        }
        
        setLoading(false);
        setAuthChecked(true);
      }
    );

    // Check for existing session
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('Initial session check:', session?.user?.id);
      
      if (session) {
        // Check if session is expired
        const now = Math.floor(Date.now() / 1000);
        if (session.expires_at && session.expires_at < now) {
          handleTokenExpiry();
          return;
        }
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchProfile(session.user.id);
      }
      setLoading(false);
      setAuthChecked(true);
    });

    return () => {
      subscription.unsubscribe();
      if (refreshTimer) {
        clearTimeout(refreshTimer);
      }
    };
  }, [fetchProfile, handleTokenExpiry]);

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
      }

      console.log('Sign in successful:', data.user?.id);

      // Redirect to dashboard after successful login
      if (data.user) {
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

      // Ensure role is properly set in metadata
      const userData = {
        full_name: fullName,
        role: role, // Explicitly set role
        ...additionalData
      };

      console.log('Signup userData:', userData);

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
    authChecked,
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
