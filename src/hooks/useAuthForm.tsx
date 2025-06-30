
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSignupHandler } from '@/hooks/auth/useSignupHandler';
import { useLoginHandler } from '@/hooks/auth/useLoginHandler';
import { toast } from 'sonner';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const { loading } = useAuth();
  const navigate = useNavigate();
  const { handleSignup, isSubmitting: isSignupSubmitting } = useSignupHandler();
  const { handleLogin, isSubmitting: isLoginSubmitting } = useLoginHandler();

  const isSubmitting = isSignupSubmitting || isLoginSubmitting;

  const handleAuthLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setError('');
    
    try {
      const result = await handleLogin(data, expectedRole);
      
      if (result?.error) {
        setError(result.error.message || 'שגיאה בהתחברות');
      } else {
        // Navigation will be handled by the login handler
        console.log('Login successful, navigation handled by login handler');
      }
    } catch (err: any) {
      console.error('Auth form login error:', err);
      setError(err?.message || 'שגיאה בהתחברות');
    }
  };

  const handleAuthSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
    phone?: string;
  }) => {
    setError('');
    
    try {
      const result = await handleSignup(data);
      
      if (result?.error) {
        setError(result.error.message || 'שגיאה בהרשמה');
        return { error: result.error };
      } else if (result?.autoLoggedIn) {
        // User was automatically logged in and navigation is handled
        console.log('Signup and auto-login successful');
        return { error: null, autoLoggedIn: true };
      } else if (result?.switchToLogin) {
        // For cases where auto-login failed but signup succeeded
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      }
      
      return { error: null, autoLoggedIn: true };
    } catch (err: any) {
      console.error('Auth form signup error:', err);
      setError(err?.message || 'שגיאה בהרשמה');
      return { error: err };
    }
  };

  const clearError = () => setError('');

  return {
    error,
    isSubmitting,
    handleLogin: handleAuthLogin,
    handleSignup: handleAuthSignup,
    clearError,
  };
};
