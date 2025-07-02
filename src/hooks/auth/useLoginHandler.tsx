
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';
import { useNavigate } from 'react-router-dom';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfile } = useProfileFetcher();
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
          throw new Error(`שגיאה בהתחברות: ${authError.message}`);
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

      // Always fetch profile to validate user exists in our system
      console.log('🔍 Fetching user profile...');
      
      // Add delay to ensure profile is available
      await new Promise(resolve => setTimeout(resolve, 500));

      const profile = await fetchProfile(authData.user.id);

      if (!profile) {
        console.error('❌ Profile not found for user');
        await supabase.auth.signOut();
        throw new Error('לא נמצא פרופיל משתמש במערכת. אנא פנה למנהל המערכת.');
      }

      console.log('📋 Profile loaded:', { 
        id: profile.id, 
        role: profile.role, 
        email: profile.email,
        full_name: profile.full_name
      });

      // Role validation if required
      if (expectedRole) {
        const profileRole = String(profile.role || '').trim().toLowerCase();
        const expectedRoleStr = String(expectedRole || '').trim().toLowerCase();

        console.log('🔍 Role validation - Profile:', profileRole, 'Expected:', expectedRoleStr);

        if (profileRole !== expectedRoleStr) {
          console.error('❌ Role mismatch. Expected:', expectedRoleStr, 'Got:', profileRole);
          await supabase.auth.signOut();

          if (expectedRole === 'tenant') {
            throw new Error('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או פנה למנהל המערכת.');
          } else {
            throw new Error('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או פנה למנהל המערכת.');
          }
        }

        console.log('✅ Role validation successful');
      }

      console.log('🎉 Login process completed successfully');
      toast.success('התחברת בהצלחה!');

      // Navigate based on role - with additional logging
      console.log('🧭 Starting navigation process...');
      
      // Wait for auth state to propagate
      setTimeout(() => {
        try {
          if (expectedRole === 'contractor') {
            console.log('🏢 Navigating to contractor dashboard');
            navigate('/contractor', { replace: true });
          } else if (expectedRole === 'tenant') {
            console.log('🏠 Navigating to tenant dashboard');
            navigate('/tenant', { replace: true });
          } else {
            // Determine redirect from profile
            console.log('🔍 Determining navigation from profile role:', profile.role);
            
            if (profile.role?.toLowerCase() === 'contractor') {
              console.log('🏢 Navigating to contractor dashboard (from profile)');
              navigate('/contractor', { replace: true });
            } else if (profile.role?.toLowerCase() === 'admin') {
              console.log('👑 Navigating to admin dashboard');
              navigate('/admin', { replace: true });
            } else {
              console.log('🏠 Navigating to tenant dashboard (default)');
              navigate('/tenant', { replace: true });
            }
          }
          
          console.log('✅ Navigation completed');
        } catch (navError) {
          console.error('❌ Navigation error:', navError);
          toast.error('שגיאה בניווט. אנא רענן את הדף.');
        }
      }, 300);

      return { error: null };
    } catch (err: any) {
      console.error('💥 Login exception:', err);
      
      // Enhanced error reporting
      if (err.message) {
        toast.error(err.message);
      } else {
        toast.error('שגיאה לא צפויה בהתחברות. אנא נסה שוב.');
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
