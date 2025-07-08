
import { createContext, useContext, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuthState } from './auth/useAuthState';
import { useProfileFetcher } from './auth/useProfileFetcher';
import { useAuthActions } from './auth/useAuthActions';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface AuthContextType {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  authChecked: boolean;
  isSigningOut: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, fullName: string, role: 'contractor' | 'tenant', additionalData?: any) => Promise<{ error: any }>;
  signOut: (userRole?: 'contractor' | 'tenant' | 'admin') => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const { 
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
    getLogoutTargetRole
  } = useAuthState();
  const { fetchProfile } = useProfileFetcher();
  const { signIn, signUp, signOut: originalSignOut } = useAuthActions();

  // Enhanced signOut that manages state properly
  const signOut = async (userRole?: 'contractor' | 'tenant' | 'admin') => {
    startSignOut(userRole);
    try {
      await originalSignOut(userRole);
    } finally {
      // This will be called if user navigates back, but normally won't be reached
      // due to window.location.href redirect
      completeSignOut();
    }
  };

  useEffect(() => {
    console.log('🔧 useAuth - Setting up auth state management...');
    
    let mounted = true;

    // Check if we're in the middle of a logout process
    const logoutRole = getLogoutTargetRole();
    if (isSigningOut && logoutRole) {
      console.log('🚪 useAuth - Logout in progress, completing redirect to:', logoutRole === 'contractor' ? '/login-contractor' : '/auth');
      // Complete the logout process by redirecting
      const redirectUrl = logoutRole === 'contractor' ? '/login-contractor' : '/auth';
      
      // Clean up and redirect
      setTimeout(() => {
        completeSignOut();
        if (window.location.pathname !== redirectUrl.replace('/', '')) {
          window.location.href = redirectUrl;
        }
      }, 100);
      return;
    }

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth - Auth state changed:', event, {
          userId: session?.user?.id,
          hasSession: !!session,
          isSigningOut
        });

        if (!mounted) return;

        if (event === 'SIGNED_OUT') {
          console.log('🚪 useAuth - User signed out - clearing state only');
          clearAuthState();
          // Don't redirect here - let signOut handle it
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          console.log('👤 useAuth - User signed in or token refreshed');
          updateAuthState(session);

          if (session?.user && !isSigningOut) {
            setTimeout(async () => {
              try {
                const profileData = await fetchProfile(session.user.id);
                if (profileData && mounted && !isSigningOut) {
                  console.log('✅ useAuth - Profile loaded for auth event:', {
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
                      console.log('📝 useAuth - Login activity logged');
                    } catch (error) {
                      console.error('❌ useAuth - Error logging login activity:', error);
                    }
                  }
                }
              } catch (error) {
                console.error('❌ useAuth - Error fetching profile:', error);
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
        console.log('🔍 useAuth - Checking for existing session...');
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        if (error) {
          console.error('❌ useAuth - Error getting session:', error);
          if (mounted) {
            clearAuthState();
          }
          return;
        }
        console.log('📋 useAuth - Initial session check:', {
          hasSession: !!currentSession,
          userId: currentSession?.user?.id
        });
        if (mounted) {
          updateAuthState(currentSession);
          if (currentSession?.user && !isSigningOut) {
            console.log('👤 useAuth - Session found, fetching profile...');
            try {
              const profileData = await fetchProfile(currentSession.user.id);
              if (profileData && mounted && !isSigningOut) {
                console.log('✅ useAuth - Profile loaded:', {
                  role: profileData.role,
                  email: profileData.email
                });
                setProfile(profileData);
              } else if (mounted) {
                setInitialLoadingComplete();
              }
            } catch (error) {
              console.error('❌ useAuth - Error fetching profile:', error);
              if (mounted) setInitialLoadingComplete();
            }
          } else {
            console.log('🔍 useAuth - No session found');
            setInitialLoadingComplete();
          }
        }
      } catch (error) {
        console.error('❌ useAuth - Error in initializeAuth:', error);
        if (mounted) {
          clearAuthState();
        }
      }
    };

    // Initialize auth state
    initializeAuth();

    return () => {
      console.log('🧹 useAuth - Cleaning up auth listener');
      mounted = false;
      subscription.unsubscribe();
    };
  }, [isSigningOut, getLogoutTargetRole]);

  const value = {
    user,
    session,
    profile,
    loading,
    authChecked,
    isSigningOut,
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
