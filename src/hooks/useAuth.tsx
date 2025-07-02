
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
    resetLoadingState 
  } = useAuthState();
  
  const { fetchProfile } = useProfileFetcher();
  const { signIn, signUp, signOut } = useAuthActions();

  useEffect(() => {
    console.log('🔧 useAuth - Setting up auth state listener...');
    
    let initialSessionCheckDone = false;
    
    // First, get the current session immediately
    const getCurrentSession = async () => {
      try {
        console.log('🔍 useAuth - Checking for existing session...');
        const { data: { session: currentSession }, error } = await supabase.auth.getSession();
        
        if (error) {
          console.error('❌ useAuth - Error getting session:', error);
          updateAuthState(null);
          return;
        }

        console.log('📋 useAuth - Current session check result:', {
          hasSession: !!currentSession,
          userId: currentSession?.user?.id,
          sessionExpiry: currentSession?.expires_at
        });

        initialSessionCheckDone = true;
        updateAuthState(currentSession);

        if (currentSession?.user) {
          console.log('👤 useAuth - Current session found, fetching profile...');
          try {
            const profileData = await fetchProfile(currentSession.user.id);
            if (profileData) {
              console.log('✅ useAuth - Current profile loaded:', {
                role: profileData.role,
                email: profileData.email
              });
              setProfile(profileData);
            }
          } catch (error) {
            console.error('❌ useAuth - Error fetching current profile:', error);
          }
        }
      } catch (error) {
        console.error('❌ useAuth - Error in getCurrentSession:', error);
        initialSessionCheckDone = true;
        updateAuthState(null);
      }
    };

    // Set up the listener for future changes first
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth - Auth state changed:', event, {
          userId: session?.user?.id,
          hasSession: !!session,
          sessionExpiry: session?.expires_at,
          initialCheckDone: initialSessionCheckDone
        });

        // אם זה לא האירוע הראשוני, נעדכן את המצב
        if (event !== 'INITIAL_SESSION' || initialSessionCheckDone) {
          updateAuthState(session);

          if (session?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED')) {
            console.log('👤 useAuth - User signed in or token refreshed, fetching profile...');
            
            // Use setTimeout to prevent blocking the auth state change
            setTimeout(async () => {
              try {
                console.log('📊 useAuth - Fetching profile for user:', session.user.id);
                const profileData = await fetchProfile(session.user.id);
                
                if (profileData) {
                  console.log('✅ useAuth - Profile loaded successfully:', {
                    role: profileData.role,
                    email: profileData.email,
                    fullName: profileData.full_name
                  });
                  setProfile(profileData);

                  // Log login activity only for actual sign-ins, not token refreshes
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
                } else {
                  console.warn('⚠️ useAuth - Profile data not found for user:', session.user.id);
                }
              } catch (error) {
                console.error('❌ useAuth - Error fetching profile:', error);
              }
            }, 100);
          } else if (event === 'SIGNED_OUT') {
            console.log('🚪 useAuth - User signed out');
            setProfile(null);
          }
        }
      }
    );

    // Then get current session
    getCurrentSession();

    return () => {
      console.log('🧹 useAuth - Cleaning up auth listener');
      subscription.unsubscribe();
    };
  }, []); // Empty dependency array to prevent re-running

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
