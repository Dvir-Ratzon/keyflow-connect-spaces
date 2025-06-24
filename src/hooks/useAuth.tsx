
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
      console.log('useAuth - fetchProfile - Attempting to fetch profile for user:', userId, 'retry:', retryCount);
      
      // Add small delay on retries to allow DB operations to complete
      if (retryCount > 0) {
        await new Promise(resolve => setTimeout(resolve, 500 * retryCount));
      }
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('useAuth - fetchProfile - Error fetching profile:', error);
        
        // Retry up to 5 times for transient errors
        if (retryCount < 5 && (error.code === 'PGRST116' || error.message.includes('timeout') || error.message.includes('connection'))) {
          console.log('useAuth - fetchProfile - Retrying profile fetch in', (retryCount + 1) * 500, 'ms...');
          setTimeout(() => {
            fetchProfile(userId, retryCount + 1);
          }, (retryCount + 1) * 500);
          return;
        }
        
        // If it's a "not found" error after retries, the profile might not exist yet
        if (error.code === 'PGRST116') {
          console.warn('useAuth - fetchProfile - Profile not found for user:', userId);
        }
        
        return;
      }

      if (data) {
        console.log('useAuth - fetchProfile - Profile loaded successfully:', data);
        console.log('useAuth - fetchProfile - Profile role:', data.role);
        setProfile(data);
      } else {
        console.warn('useAuth - fetchProfile - No profile data returned for user:', userId);
      }
    } catch (error) {
      console.error('useAuth - fetchProfile - Exception in fetchProfile:', error);
      
      // Retry for network errors
      if (retryCount < 5) {
        console.log('useAuth - fetchProfile - Retrying profile fetch due to exception...');
        setTimeout(() => {
          fetchProfile(userId, retryCount + 1);
        }, (retryCount + 1) * 500);
      }
    }
  }, []);

  const handleTokenExpiry = useCallback(async () => {
    console.log('useAuth - Token expired, signing out user');
    try {
      await supabase.auth.signOut();
      toast.error('תקופת ההתחברות פגה. אנא התחבר מחדש.');
      window.location.href = '/auth';
    } catch (error) {
      console.error('useAuth - Error handling token expiry:', error);
      window.location.href = '/auth';
    }
  }, []);

  useEffect(() => {
    let refreshTimer: NodeJS.Timeout;

    console.log('useAuth - Setting up auth state listener...');

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('useAuth - Auth state changed:', event, session?.user?.id);
        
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
            console.warn('useAuth - Session is expired');
            handleTokenExpiry();
            return;
          }

          // Set up token refresh timer
          if (session.expires_at) {
            const refreshTime = (session.expires_at - now - 300) * 1000; // Refresh 5 minutes before expiry
            if (refreshTime > 0) {
              refreshTimer = setTimeout(async () => {
                try {
                  console.log('useAuth - Refreshing session token...');
                  const { data, error } = await supabase.auth.refreshSession();
                  if (error) {
                    console.error('useAuth - Token refresh failed:', error);
                    handleTokenExpiry();
                  } else {
                    console.log('useAuth - Token refresh successful');
                  }
                } catch (error) {
                  console.error('useAuth - Token refresh error:', error);
                  handleTokenExpiry();
                }
              }, refreshTime);
            }
          }

          // Fetch profile with proper sequencing
          console.log('useAuth - User authenticated, fetching profile...');
          // Wait a bit to ensure auth state is fully set before fetching profile
          setTimeout(() => {
            fetchProfile(session.user.id);
          }, 100);
        } else {
          console.log('useAuth - No user session, clearing profile');
          setProfile(null);
        }
        
        setLoading(false);
        setAuthChecked(true);
      }
    );

    // Check for existing session
    console.log('useAuth - Checking for existing session...');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('useAuth - Initial session check:', session?.user?.id);
      
      if (session) {
        // Check if session is expired
        const now = Math.floor(Date.now() / 1000);
        if (session.expires_at && session.expires_at < now) {
          console.warn('useAuth - Initial session is expired');
          handleTokenExpiry();
          return;
        }
      }
      
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        console.log('useAuth - Initial session found, fetching profile...');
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

  const clearAuthState = () => {
    console.log('useAuth - Clearing auth state from storage...');
    localStorage.removeItem('supabase.auth.token');
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
  };

  const signIn = async (email: string, password: string) => {
    try {
      console.log('useAuth - signIn - Starting sign in process...');
      clearAuthState();
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('useAuth - signIn - Signout error (expected):', err);
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('useAuth - signIn - Sign in error:', error);
        throw error;
      }

      console.log('useAuth - signIn - Sign in successful:', data.user?.id);

      // Redirect to dashboard after successful login
      if (data.user) {
        window.location.href = '/';
      }

      return { error: null };
    } catch (error) {
      console.error('useAuth - signIn - Sign in failed:', error);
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
      console.log('useAuth - signUp - Starting signup process...');
      clearAuthState();

      console.log('useAuth - signUp - Starting signup for:', email, 'with role:', role, 'additionalData:', additionalData);

      // Ensure role is properly set in metadata
      const userData = {
        full_name: fullName,
        role: role, // Explicitly set role
        ...additionalData
      };

      console.log('useAuth - signUp - Signup userData:', userData);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: userData
        }
      });

      if (error) {
        console.error('useAuth - signUp - Signup error:', error);
        throw error;
      }

      console.log('useAuth - signUp - Signup successful:', data);
      return { error: null };
    } catch (error) {
      console.error('useAuth - signUp - Signup failed:', error);
      return { error };
    }
  };

  const signOut = async () => {
    try {
      console.log('useAuth - signOut - Starting sign out process...');
      clearAuthState();
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('useAuth - signOut - Signout error (expected):', err);
      }
      
      window.location.href = '/auth';
    } catch (error) {
      console.error('useAuth - signOut - Error signing out:', error);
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
