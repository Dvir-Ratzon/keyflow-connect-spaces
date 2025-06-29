
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export const useUpdatePassword = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [isValidToken, setIsValidToken] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    console.log('🔍 Checking for password recovery session...');
    
    // Check if user came from password recovery email
    const checkRecoverySession = async () => {
      try {
        // Get current session
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        
        if (sessionError) {
          console.error('❌ Session error:', sessionError);
          setError('שגיאה בטעינת הפגישה');
          setIsLoading(false);
          return;
        }

        if (!session) {
          console.log('❌ No session found');
          setError('לא נמצא קישור תקין לעדכון סיסמה');
          setIsLoading(false);
          return;
        }

        console.log('✅ Valid recovery session found');
        setIsValidToken(true);
        setIsLoading(false);
      } catch (err: any) {
        console.error('❌ Unexpected error:', err);
        setError('שגיאה בלתי צפויה');
        setIsLoading(false);
      }
    };

    checkRecoverySession();

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        console.log('🔄 Auth state changed:', event, !!session);
        
        if (event === 'PASSWORD_RECOVERY' && session) {
          console.log('✅ Password recovery event detected');
          setIsValidToken(true);
          setIsLoading(false);
        } else if (event === 'SIGNED_OUT') {
          console.log('🚪 User signed out');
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

      console.log('🔄 Updating password...');

      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        console.error('❌ Password update error:', error);
        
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

      console.log('✅ Password updated successfully');
      setSuccess(true);

      // Sign out after successful password update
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
