
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfileWithRetry } = useProfileFetcher();

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);

    console.log('🔐 Starting login process for:', data.email);
    console.log('🎯 Expected role:', expectedRole);

    try {
      // Clean up any existing auth state first
      console.log('🧹 Cleaning up existing auth state...');
      localStorage.removeItem('supabase.auth.token');
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
          localStorage.removeItem(key);
        }
      });

      // Sign out any existing session
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('🔄 Previous signout (expected):', err);
      }

      // Wait a moment for cleanup to complete
      await new Promise(resolve => setTimeout(resolve, 100));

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
        await new Promise(resolve => setTimeout(resolve, 1500));

        const profile = await fetchProfileWithRetry(authData.user.id, expectedRole);

        if (!profile) {
          console.error('❌ Profile fetch failed after retries');
          await supabase.auth.signOut({ scope: 'global' });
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
          await supabase.auth.signOut({ scope: 'global' });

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

      // Small delay before redirect to ensure toast is shown
      await new Promise(resolve => setTimeout(resolve, 300));

      // Handle redirects based on expected role
      if (expectedRole === 'contractor') {
        console.log('🏢 Redirecting to contractor dashboard');
        window.location.replace('/contractor');
      } else if (expectedRole === 'tenant') {
        console.log('🏠 Redirecting to tenant dashboard');
        window.location.replace('/tenant');
      } else {
        // Determine redirect from profile if no expected role
        console.log('🔍 No expected role, determining from profile...');
        try {
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('role')
            .eq('id', authData.user.id)
            .single();

          if (error) {
            console.error('❌ Error fetching profile for redirect:', error);
            window.location.replace('/tenant');
            return { error: null };
          }

          console.log('🎯 Redirecting based on profile role:', profile?.role);

          if (profile?.role?.toLowerCase() === 'contractor') {
            window.location.replace('/contractor');
          } else if (profile?.role?.toLowerCase() === 'admin') {
            window.location.replace('/admin');
          } else {
            window.location.replace('/tenant');
          }
        } catch (err) {
          console.error('❌ Exception determining redirect path:', err);
          window.location.replace('/tenant');
        }
      }

      return { error: null };
    } catch (err) {
      console.error('💥 Login exception:', err);
      
      // Clean up on error
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (cleanupErr) {
        console.error('🧹 Cleanup error:', cleanupErr);
      }
      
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
