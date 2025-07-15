
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useProfileFetcher } from './useProfileFetcher';
import { useNavigate } from 'react-router-dom';
import { authLogger } from '@/utils/logger';

export const useLoginHandler = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { fetchProfile } = useProfileFetcher();
  const navigate = useNavigate();

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setIsSubmitting(true);

    authLogger.info('Starting login process', { email: data.email, expectedRole });

    try {
      authLogger.debug('Attempting authentication...');
      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email.trim(),
        password: data.password,
      });

      if (authError) {
        authLogger.error('Authentication failed', authError);
        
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
        authLogger.error('No user/session data returned from authentication');
        throw new Error('שגיאה בהתחברות. אנא נסה שוב.');
      }

      authLogger.info('Authentication successful', { 
        userId: authData.user.id,
        expiresAt: authData.session.expires_at,
        hasAccessToken: !!authData.session.access_token
      });

      // Always fetch profile to validate user exists in our system
      authLogger.debug('Fetching user profile...');
      
      // Add delay to ensure profile is available
      await new Promise(resolve => setTimeout(resolve, 500));

      const profile = await fetchProfile(authData.user.id);

      if (!profile) {
        authLogger.error('Profile not found for user');
        await supabase.auth.signOut();
        throw new Error('לא נמצא פרופיל משתמש במערכת. אנא פנה למנהל המערכת.');
      }

      authLogger.info('Profile loaded successfully', { 
        profileId: profile.id, 
        role: profile.role, 
        email: profile.email,
        fullName: profile.full_name
      });

      // Role validation if required
      if (expectedRole) {
        const profileRole = String(profile.role || '').trim().toLowerCase();
        const expectedRoleStr = String(expectedRole || '').trim().toLowerCase();

        authLogger.debug('Validating user role', { profileRole, expectedRole: expectedRoleStr });

        if (profileRole !== expectedRoleStr) {
          authLogger.error('Role mismatch detected', { expected: expectedRoleStr, actual: profileRole });
          await supabase.auth.signOut();

          if (expectedRole === 'tenant') {
            throw new Error('אינך רשום כדייר במערכת. אנא השתמש בכניסה לקבלנים או פנה למנהל המערכת.');
          } else {
            throw new Error('אינך רשום כקבלן במערכת. אנא השתמש בכניסה לדיירים או פנה למנהל המערכת.');
          }
        }

        authLogger.info('Role validation successful');
      }

      authLogger.info('Login process completed successfully');
      toast.success('התחברת בהצלחה!');

      // Navigate based on role - with additional logging
      authLogger.debug('Starting navigation process...');
      
      // Wait for auth state to propagate
      setTimeout(() => {
        try {
          if (expectedRole === 'contractor') {
            authLogger.info('Navigating to contractor dashboard');
            navigate('/contractor', { replace: true });
          } else if (expectedRole === 'tenant') {
            authLogger.info('Navigating to tenant dashboard');
            navigate('/tenant', { replace: true });
          } else {
            // Determine redirect from profile
            authLogger.debug('Determining navigation from profile role', { role: profile.role });
            
            if (profile.role?.toLowerCase() === 'contractor') {
              authLogger.info('Navigating to contractor dashboard (from profile)');
              navigate('/contractor', { replace: true });
            } else if (profile.role?.toLowerCase() === 'admin') {
              authLogger.info('Navigating to admin dashboard');
              navigate('/admin', { replace: true });
            } else {
              authLogger.info('Navigating to tenant dashboard (default)');
              navigate('/tenant', { replace: true });
            }
          }
          
          authLogger.info('Navigation completed successfully');
        } catch (navError) {
          authLogger.error('Navigation error occurred', navError);
          toast.error('שגיאה בניווט. אנא רענן את הדף.');
        }
      }, 300);

      return { error: null };
    } catch (err: any) {
      authLogger.error('Login process failed', err);
      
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
