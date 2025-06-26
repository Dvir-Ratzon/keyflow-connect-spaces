
import { useState } from 'react';
import { useLoginHandler } from './auth/useLoginHandler';
import { useSignupHandler } from './auth/useSignupHandler';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const { handleLogin: loginHandler, isSubmitting: isLoginSubmitting } = useLoginHandler();
  const { handleSignup: signupHandler, isSubmitting: isSignupSubmitting } = useSignupHandler();

  const clearError = () => {
    console.log('🧹 Clearing form error');
    setError('');
  };

  const handleLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    console.log('🎯 useAuthForm - Starting login process with role:', expectedRole);
    setError('');
    
    try {
      console.log('📧 Login attempt for email:', data.email);
      const result = await loginHandler(data, expectedRole);
      console.log('✅ useAuthForm - Login completed successfully');
      return result;
    } catch (err: any) {
      console.error('❌ useAuthForm - Login failed:', err);
      
      let errorMessage = 'שגיאה בהתחברות. אנא נסה שוב.';
      
      if (err.message) {
        errorMessage = err.message;
      } else if (err.error?.message) {
        errorMessage = err.error.message;
      }
      
      console.log('📝 Setting error message:', errorMessage);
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
    console.log('🎯 useAuthForm - Starting signup process');
    setError('');
    
    try {
      console.log('📧 Signup attempt for email:', data.email, 'role:', data.role);
      const result = await signupHandler(data);
      console.log('✅ useAuthForm - Signup completed successfully');
      return result;
    } catch (err: any) {
      console.error('❌ useAuthForm - Signup failed:', err);
      
      let errorMessage = 'שגיאה בהרשמה. אנא נסה שוב.';
      
      if (err.message) {
        errorMessage = err.message;
      } else if (err.error?.message) {
        errorMessage = err.error.message;
      }
      
      console.log('📝 Setting signup error message:', errorMessage);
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
