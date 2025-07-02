
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfile } = useProfileFetcher();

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

      // Don't navigate here - let the auth state change handle it
      console.log('✅ Login successful, auth state will handle navigation');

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
