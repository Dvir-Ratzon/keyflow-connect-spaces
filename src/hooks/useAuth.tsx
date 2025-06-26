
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
  const { user, session, profile, loading, authChecked, setProfile, updateAuthState } = useAuthState();
  const { fetchProfile } = useProfileFetcher();
  const { signIn, signUp, signOut } = useAuthActions();

  useEffect(() => {
    console.log('🔧 useAuth - Setting up auth state listener...');
    console.log('🔧 useAuth - Initial state:', { hasUser: !!user, hasProfile: !!profile, loading, authChecked });

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        console.log('🔄 useAuth - Auth state changed:', event, {
          userId: session?.user?.id,
          hasSession: !!session,
          sessionExpiry: session?.expires_at
        });

        updateAuthState(session);

        if (session?.user && event === 'SIGNED_IN') {
          console.log('👤 useAuth - User signed in, fetching profile...');
          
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

                // Log login activity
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
    );

    // Check for existing session
    console.log('🔍 useAuth - Checking for existing session...');
    supabase.auth.getSession().then(({ data: { session } }) => {
      console.log('📋 useAuth - Initial session check result:', {
        hasSession: !!session,
        userId: session?.user?.id,
        sessionExpiry: session?.expires_at
      });
      
      updateAuthState(session);
      
      if (session?.user) {
        console.log('👤 useAuth - Initial session found, fetching profile...');
        fetchProfile(session.user.id).then(profileData => {
          if (profileData) {
            console.log('✅ useAuth - Initial profile loaded:', {
              role: profileData.role,
              email: profileData.email
            });
            setProfile(profileData);
          }
        }).catch(error => {
          console.error('❌ useAuth - Error fetching initial profile:', error);
        });
      }
    }).catch(error => {
      console.error('❌ useAuth - Error getting initial session:', error);
    });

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
