
import { createContext, useContext, useEffect } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { useAuthState } from './auth/useAuthState';
import { useProfileFetcher } from './auth/useProfileFetcher';
import { useTokenManager } from './auth/useTokenManager';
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
  const { user, session, profile, loading, authChecked, setProfile, updateAuthState, clearAuthState } = useAuthState();
  const { fetchProfile } = useProfileFetcher();
  const { handleTokenExpiry, setupTokenRefresh } = useTokenManager();
  const { signIn, signUp, signOut } = useAuthActions();

  useEffect(() => {
    let refreshTimer: NodeJS.Timeout;

    console.log('🔧 useAuth - Setting up auth state listener...');

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth - Auth state changed:', event, session?.user?.id);

        if (refreshTimer) {
          clearTimeout(refreshTimer);
        }

        updateAuthState(session);

        if (session?.user) {
          const now = Math.floor(Date.now() / 1000);
          if (session.expires_at && session.expires_at < now) {
            console.warn('⚠️ useAuth - Session is expired');
            handleTokenExpiry();
            return;
          }

          refreshTimer = setupTokenRefresh(session);
          
          console.log('👤 useAuth - User authenticated, fetching profile...');
          
          // Defer profile fetching to prevent blocking auth state updates
          setTimeout(async () => {
            const profileData = await fetchProfile(session.user.id);
            if (profileData) {
              console.log('✅ useAuth - Profile loaded successfully');
              setProfile(profileData);

              // Log login activity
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
                } catch (error) {
                  console.error('Error logging login activity:', error);
                }
              }
            } else {
              console.warn('⚠️ useAuth - Profile data not found, retrying...');
              // Try one more time with a longer delay if profile is not found
              setTimeout(async () => {
                const retryProfileData = await fetchProfile(session.user.id);
                if (retryProfileData) {
                  console.log('✅ useAuth - Profile loaded on retry');
                  setProfile(retryProfileData);
                } else {
                  console.error('❌ useAuth - Failed to fetch profile data after retry');
                }
              }, 1500);
            }
          }, 100);
        } else {
          console.log('🚪 useAuth - No user session, clearing profile');
          
          // Log logout activity if we had a user before
          if (event === 'SIGNED_OUT' && user) {
            try {
              await supabase.rpc('log_activity', {
                p_user_id: user.id,
                p_action: 'user_logout',
                p_entity_type: 'user',
                p_entity_id: user.id,
                p_project_id: null,
                p_details: {
                  email: user.email,
                },
              });
            } catch (error) {
              console.error('Error logging logout activity:', error);
            }
          }
          
          setProfile(null);
        }
      }
    );

    console.log('🔍 useAuth - Checking for existing session...');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('📋 useAuth - Initial session check:', session?.user?.id);

      if (session) {
        const now = Math.floor(Date.now() / 1000);
        if (session.expires_at && session.expires_at < now) {
          console.warn('⚠️ useAuth - Initial session is expired');
          handleTokenExpiry();
          return;
        }
      }

      updateAuthState(session);
      if (session?.user) {
        console.log('👤 useAuth - Initial session found, fetching profile...');
        fetchProfile(session.user.id).then(profileData => {
          if (profileData) {
            setProfile(profileData);
          }
        });
      }
    });

    return () => {
      subscription.unsubscribe();
      if (refreshTimer) {
        clearTimeout(refreshTimer);
      }
    };
  }, [fetchProfile, handleTokenExpiry, setupTokenRefresh, updateAuthState, setProfile, user]);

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
