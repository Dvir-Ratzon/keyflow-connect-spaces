
import { createContext, useContext, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuthState } from './auth/useAuthState';
import { useProfileFetcher } from './auth/useProfileFetcher';
import { useAuthActions } from './auth/useAuthActions';
import { authLogger } from '@/utils/logger';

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
  const { 
    user, 
    session, 
    profile, 
    loading, 
    authChecked, 
    setProfile, 
    updateAuthState, 
    clearAuthState,
    setInitialLoadingComplete
  } = useAuthState();
  const { fetchProfile } = useProfileFetcher();
  const { signIn, signUp, signOut } = useAuthActions();

  useEffect(() => {
    authLogger.info('Setting up auth state management');
    
    let mounted = true;

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        authLogger.info('Auth state changed', {
          event,
          userId: session?.user?.id,
          hasSession: !!session
        });

        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          authLogger.info('User signed out');
          clearAuthState();
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          authLogger.info('User signed in or token refreshed');
          updateAuthState(session);

          if (session?.user) {
            setTimeout(async () => {
              try {
                const profileData = await fetchProfile(session.user.id);
                if (profileData && mounted) {
                  authLogger.info('Profile loaded for auth event', {
                    role: profileData.role,
                    email: profileData.email
                  });
                  setProfile(profileData);

                  if (event === 'SIGNED_IN') {
                    try {
                      await supabase.rpc('log_activity', {
                        p_user_id: session.user.id,
                        p_action: 'user_login',
                        p_entity_type: 'user',
                        p_entity_id: session.user.id,
                        p_project_id: null,
                        p_details: {
                          email: session.user.email,
                          role: profileData.role,
                        },
                      });
                      authLogger.info('Login activity logged');
                    } catch (error) {
                      authLogger.error('Error logging login activity', error);
                    }
                  }
                }
              } catch (error) {
                authLogger.error('Error fetching profile', error);
              }
            }, 100);
          }
        } else {
          updateAuthState(session);
        }
      }
    );

    // THEN check for existing session
    const initializeAuth = async () => {
      try {
        authLogger.info('Checking for existing session');
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        if (error) {
          authLogger.error('Error getting session', error);
          if (mounted) {
            clearAuthState();
          }
          return;
        }
        authLogger.info('Initial session check', {
          hasSession: !!currentSession,
          userId: currentSession?.user?.id
        });
        if (mounted) {
          updateAuthState(currentSession);
          if (currentSession?.user) {
            authLogger.info('Session found, fetching profile');
            try {
              const profileData = await fetchProfile(currentSession.user.id);
              if (profileData && mounted) {
                authLogger.info('Profile loaded', {
                  role: profileData.role,
                  email: profileData.email
                });
                setProfile(profileData);
              } else if (mounted) {
                // Even if profile not found, mark loading complete
                setInitialLoadingComplete();
              }
            } catch (error) {
              authLogger.error('Error fetching profile', error);
              if (mounted) setInitialLoadingComplete();
            }
          } else {
            authLogger.info('No session found');
            setInitialLoadingComplete();
          }
        }
      } catch (error) {
        authLogger.error('Error in initializeAuth', error);
        if (mounted) {
          clearAuthState();
        }
      }
    };

    // Initialize auth state
    initializeAuth();

    return () => {
      authLogger.info('Cleaning up auth listener');
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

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
