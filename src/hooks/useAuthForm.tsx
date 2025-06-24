
import { useState } from 'react';
import { useLoginHandler } from './auth/useLoginHandler';
import { useSignupHandler } from './auth/useSignupHandler';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const { handleLogin: loginHandler, isSubmitting: isLoginSubmitting } = useLoginHandler();
  const { handleSignup: signupHandler, isSubmitting: isSignupSubmitting } = useSignupHandler();

  const clearError = () => setError('');

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setError('');
    
    try {
      const result = await loginHandler(data, expectedRole);
      return result;
    } catch (err: any) {
      setError(err.message || 'שגיאה בהתחברות. אנא נסה שוב.');
      return { error: err };
    }
  };

  const handleSignup = async (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
  }) => {
    setError('');
    
    try {
      const result = await signupHandler(data);
      return result;
    } catch (err: any) {
      const errorMessage = err.message || 'שגיאה בהרשמה. אנא נסה שוב.';
      setError(errorMessage);
      
      if (err.message?.includes('המשתמש כבר רשום במערכת')) {
        return { error: err, switchToLogin: true };
      }
      
      return { error: err };
    }
  };

  return {
    error,
    isSubmitting: isLoginSubmitting || isSignupSubmitting,
    handleLogin,
    handleSignup,
    clearError,
  };
};
