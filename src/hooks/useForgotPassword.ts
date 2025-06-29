
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export const useForgotPassword = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const sendPasswordResetEmail = async (email: string) => {
    setIsLoading(true);
    setError('');
    setSuccess(false);

    try {
      console.log('🔄 Sending password reset email to:', email);
      
      // Use the current origin to ensure correct redirect URL
      const redirectTo = `${window.location.origin}/update-password`;
      console.log('📧 Redirect URL:', redirectTo);

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo,
      });

      if (error) {
        console.error('❌ Password reset error:', error);
        
        if (error.message.includes('User not found')) {
          setError('לא נמצא חשבון עם כתובת אימייל זו');
        } else if (error.message.includes('rate limit')) {
          setError('נשלחו יותר מדי בקשות. אנא נסה שוב מאוחר יותר');
        } else {
          setError('שגיאה בשליחת האימייל. אנא נסה שוב');
        }
        return;
      }

      console.log('✅ Password reset email sent successfully');
      setSuccess(true);
    } catch (err: any) {
      console.error('❌ Unexpected error:', err);
      setError('שגיאה בלתי צפויה. אנא נסה שוב');
    } finally {
      setIsLoading(false);
    }
  };

  const resetState = () => {
    setError('');
    setSuccess(false);
    setIsLoading(false);
  };

  return {
    isLoading,
    error,
    success,
    sendPasswordResetEmail,
    resetState,
  };
};
