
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
      console.log('🎯 useAuthForm - Starting login process');
      const result = await loginHandler(data, expectedRole);
      console.log('✅ useAuthForm - Login completed successfully');
      return result;
    } catch (err: any) {
      console.error('❌ useAuthForm - Login failed:', err);
      const errorMessage = err.message || 'שגיאה בהתחברות. אנא נסה שוב.';
      setError(errorMessage);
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
      console.log('🎯 useAuthForm - Starting signup process');
      const result = await signupHandler(data);
      console.log('✅ useAuthForm - Signup completed successfully');
      return result;
    } catch (err: any) {
      console.error('❌ useAuthForm - Signup failed:', err);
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
