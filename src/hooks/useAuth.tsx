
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
    console.log('🔧 useAuth - Setting up auth state management...');
    
    let mounted = true;

    // Initialize auth state immediately
    const initializeAuth = async () => {
      try {
        console.log('🔍 useAuth - Checking for existing session...');
        
        // Check for existing session first - this is critical for refresh behavior
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ useAuth - Error getting session:', error);
          if (mounted) {
            clearAuthState();
          }
          return;
        }

        console.log('📋 useAuth - Session check result:', {
          hasSession: !!currentSession,
          userId: currentSession?.user?.id,
          sessionExpiry: currentSession?.expires_at
        });

        if (mounted) {
          updateAuthState(currentSession);

          // If we have a session, fetch the profile
          if (currentSession?.user) {
            console.log('👤 useAuth - Session found, fetching profile...');
            try {
              // Add a small delay to ensure profile is available
              await new Promise(resolve => setTimeout(resolve, 100));
              
              const profileData = await fetchProfile(currentSession.user.id);
              if (profileData && mounted) {
                console.log('✅ useAuth - Profile loaded:', {
                  role: profileData.role,
                  email: profileData.email
                });
                setProfile(profileData);
              }
            } catch (error) {
              console.error('❌ useAuth - Error fetching profile:', error);
            }
          } else {
            // No session found, mark as checked
            console.log('🔍 useAuth - No session found, marking as checked');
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

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth - Auth state changed:', event, {
          userId: session?.user?.id,
          hasSession: !!session
        });

        if (!mounted) return;

        // Handle different auth events
        if (event === 'SIGNED_OUT') {
          console.log('🚪 useAuth - User signed out');
          clearAuthState();
        } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
          console.log('👤 useAuth - User signed in or token refreshed');
          updateAuthState(session);

          if (session?.user) {
            // Fetch profile for signed in user
            setTimeout(async () => {
              try {
                const profileData = await fetchProfile(session.user.id);
                if (profileData && mounted) {
                  console.log('✅ useAuth - Profile loaded for auth event:', {
                    role: profileData.role,
                    email: profileData.email
                  });
                  setProfile(profileData);

                  // Log activity only for actual sign-ins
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
          // For other events, just update the session
          updateAuthState(session);
        }
      }
    );

    // Initialize auth state - this must happen after setting up the listener
    initializeAuth();

    return () => {
      console.log('🧹 useAuth - Cleaning up auth listener');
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
