
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { authLogger } from '@/utils/logger';

export const useUpdatePassword = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    authLogger.info('Checking for password recovery session', { url: window.location.href });
    
    const checkRecoverySession = async () => {
      try {
        // First check if we have hash parameters (standard Supabase format)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        authLogger.debug('Hash params check', { accessToken: !!accessToken, refreshToken: !!refreshToken, type });

        // If we have the standard format, verify the session
        if (accessToken && refreshToken && type === 'recovery') {
          authLogger.info('Found recovery tokens in hash');
          
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (error) {
            console.error('❌ Error setting session:', error);
            setError('הקישור פג תוקף או לא תקין. אנא בקש קישור חדש');
            setIsLoading(false);
            return;
          }

          if (data.session) {
            authLogger.info('Recovery session set successfully');
            setIsValidToken(true);
            setIsLoading(false);
            return;
          }
        }

        // Check current session as fallback
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('❌ Session error:', sessionError);
          setError('שגיאה בטעינת הפגישה');
          setIsLoading(false);
          return;
        }

        if (session) {
          authLogger.info('Found existing valid session');
          setIsValidToken(true);
          setIsLoading(false);
          return;
        }

        authLogger.warn('No valid recovery session found');
        setError('לא נמצא קישור תקין לעדכון סיסמה. אנא בקש קישור חדש');
        setIsLoading(false);
      } catch (err: any) {
        console.error('❌ Unexpected error in checkRecoverySession:', err);
        setError('שגיאה בלתי צפויה');
        setIsLoading(false);
      }
    };

    checkRecoverySession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        authLogger.debug('Auth state changed', { event, hasSession: !!session });
        
        if (event === 'PASSWORD_RECOVERY' && session) {
          authLogger.info('Password recovery event detected');
          setIsValidToken(true);
          setIsLoading(false);
        } else if (event === 'SIGNED_OUT') {
          authLogger.info('User signed out');
          setIsValidToken(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const updatePassword = async (newPassword: string, confirmPassword: string) => {
    setIsUpdating(true);
    setError('');

    try {
      // Validate passwords
      if (newPassword !== confirmPassword) {
        setError('הסיסמאות אינן תואמות');
        setIsUpdating(false);
        return;
      }

      if (newPassword.length < 6) {
        setError('הסיסמה חייבת להכיל לפחות 6 תווים');
        setIsUpdating(false);
        return;
      }

      authLogger.info('Updating password');

      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        authLogger.error('Password update error', error);
        
        if (error.message.includes('session_not_found')) {
          setError('הקישור פג תוקף. אנא בקש קישור חדש');
        } else if (error.message.includes('weak_password')) {
          setError('הסיסמה חלשה מדי. אנא בחר סיסמה חזקה יותר');
        } else {
          setError('שגיאה בעדכון הסיסמה. אנא נסה שוב');
        }
        setIsUpdating(false);
        return;
      }

      authLogger.info('Password updated successfully');
      setSuccess(true);

      // Sign out after successful password update and redirect
      setTimeout(async () => {
        await supabase.auth.signOut();
        navigate('/auth');
      }, 3000);

    } catch (err: any) {
      console.error('❌ Unexpected error:', err);
      setError('שגיאה בלתי צפויה. אנא נסה שוב');
    } finally {
      setIsUpdating(false);
    }
  };

  const resetState = () => {
    setError('');
    setSuccess(false);
  };

  return {
    isLoading,
    isUpdating,
    error,
    success,
    isValidToken,
    updatePassword,
    resetState,
  };
};
