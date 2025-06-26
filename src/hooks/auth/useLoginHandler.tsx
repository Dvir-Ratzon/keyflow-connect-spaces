
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';
import { useNavigate } from 'react-router-dom';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfile } = useProfileFetcher(); // Changed from fetchProfileWithRetry to fetchProfile
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);

    console.log('🔐 Starting login process for:', data.email);
    console.log('🎯 Expected role:', expectedRole);

    try {
      console.log('🚀 Attempting authentication...');
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email.trim(),
        password: data.password,
      });

      if (authError) {
        console.error('❌ Authentication failed:', authError);
        
        // Provide user-friendly error messages
        if (authError.message.includes('Invalid login credentials')) {
          throw new Error('כתובת האימייל או הסיסמה שגויים');
        } else if (authError.message.includes('Email not confirmed')) {
          throw new Error('יש לאמת את כתובת האימייל לפני הכניסה למערכת');
        } else if (authError.message.includes('Too many requests')) {
          throw new Error('יותר מדי ניסיונות התחברות. אנא נסה שוב בעוד כמה דקות');
        } else {
          throw new Error('שגיאה בהתחברות. אנא נסה שוב.');
        }
      }

      if (!authData?.user || !authData?.session) {
        console.error('❌ No user/session data returned from authentication');
        throw new Error('שגיאה בהתחברות. אנא נסה שוב.');
      }

      console.log('✅ Authentication successful for user:', authData.user.id);
      console.log('📊 Session data:', { 
        expires_at: authData.session.expires_at,
        access_token: authData.session.access_token ? 'present' : 'missing'
      });

      // If role validation is required, fetch and validate profile
      if (expectedRole) {
        console.log('🔍 Role validation required, fetching profile...');
        
        // Add delay to ensure profile is available after signup
        await new Promise(resolve => setTimeout(resolve, 1000));

        const profile = await fetchProfile(authData.user.id); // Changed from fetchProfileWithRetry to fetchProfile

        if (!profile) {
          console.error('❌ Profile fetch failed after retries');
          await supabase.auth.signOut();
          throw new Error('לא ניתן לטעון את פרטי המשתמש. אנא נסה שוב.');
        }

        console.log('📋 Profile loaded:', { 
          id: profile.id, 
          role: profile.role, 
          email: profile.email 
        });

        // Normalize role values for comparison
        const profileRole = String(profile.role || '').trim().toLowerCase();
        const expectedRoleStr = String(expectedRole || '').trim().toLowerCase();

        console.log('🔍 Role comparison - Profile:', profileRole, 'Expected:', expectedRoleStr);

        if (profileRole !== expectedRoleStr) {
          console.error('❌ Role mismatch. Expected:', expectedRoleStr, 'Got:', profileRole);
          await supabase.auth.signOut();

          if (expectedRole === 'tenant') {
            throw new Error('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או הירשם כדייר.');
          } else {
            throw new Error('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או הירשם כקבלן.');
          }
        }

        console.log('✅ Role validation successful');
      }

      console.log('🎉 Login process completed successfully');
      toast.success('התחברת בהצלחה!');

      // Use React Router navigation instead of window.location
      // Wait a moment for the auth state to propagate
      setTimeout(() => {
        if (expectedRole === 'contractor') {
          console.log('🏢 Redirecting to contractor dashboard');
          navigate('/contractor', { replace: true });
        } else if (expectedRole === 'tenant') {
          console.log('🏠 Redirecting to tenant dashboard');
          navigate('/tenant', { replace: true });
        } else {
          // Determine redirect from profile if no expected role
          console.log('🔍 No expected role, determining from profile...');
          
          // Get current session to determine role
          supabase.auth.getSession().then(({ data: { session } }) => {
            if (session?.user) {
              supabase
                .from('profiles')
                .select('role')
                .eq('id', session.user.id)
                .single()
                .then(({ data: profile, error }) => {
                  if (error) {
                    console.error('❌ Error fetching profile for redirect:', error);
                    navigate('/tenant', { replace: true });
                    return;
                  }

                  console.log('🎯 Redirecting based on profile role:', profile?.role);

                  if (profile?.role?.toLowerCase() === 'contractor') {
                    navigate('/contractor', { replace: true });
                  } else if (profile?.role?.toLowerCase() === 'admin') {
                    navigate('/admin', { replace: true });
                  } else {
                    navigate('/tenant', { replace: true });
                  }
                });
            } else {
              navigate('/tenant', { replace: true });
            }
          });
        }
      }, 500); // Give time for auth state to update

      return { error: null };
    } catch (err) {
      console.error('💥 Login exception:', err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleLogin,
    isSubmitting,
  };
};
