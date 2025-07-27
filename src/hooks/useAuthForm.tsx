
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSignupHandler } from '@/hooks/auth/useSignupHandler';
import { useLoginHandler } from '@/hooks/auth/useLoginHandler';
import { toast } from 'sonner';
import { authLogger } from '@/utils/logger';
import { sanitizeInput, logSecurityEvent, checkRateLimit } from '@/utils/security';

export const useAuthForm = () => {
  const [error, setError] = useState('');
  const { loading } = useAuth();
  const navigate = useNavigate();
  const { handleSignup, isSubmitting: isSignupSubmitting } = useSignupHandler();
  const { handleLogin, isSubmitting: isLoginSubmitting } = useLoginHandler();

  const isSubmitting = isSignupSubmitting || isLoginSubmitting;

  const handleAuthLogin = async (data: { email: string; password: string }, expectedRole?: 'contractor' | 'tenant') => {
    setError('');
    
    // Rate limiting and input sanitization
    const sanitizedEmail = sanitizeInput(data.email);
    const rateLimitKey = `login_${sanitizedEmail}_${Date.now()}`;
    
    if (!checkRateLimit(rateLimitKey, 5, 15 * 60 * 1000)) {
      logSecurityEvent('Rate limit exceeded for login', { email: sanitizedEmail });
      setError('יותר מדי נסיונות התחברות. נסה שוב בעוד 15 דקות.');
      return;
    }
    
    authLogger.info('Starting auth form login process', { email: sanitizedEmail, expectedRole });
    
    try {
      const result = await handleLogin({ 
        email: sanitizedEmail, 
        password: data.password 
      }, expectedRole);
      
      if (result?.error) {
        authLogger.error('Auth form login failed', result.error);
        setError(result.error.message || 'שגיאה בהתחברות');
      } else {
        // Navigation will be handled by the login handler
        authLogger.info('Login successful, navigation handled by login handler');
      }
    } catch (err: any) {
      authLogger.error('Auth form login error', err);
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
    
    authLogger.info('Starting auth form signup process', { 
      email: data.email, 
      fullName: data.fullName, 
      role: data.role 
    });
    
    try {
      const result = await handleSignup(data);
      
      if (result?.error) {
        authLogger.error('Auth form signup failed', result.error);
        setError(result.error.message || 'שגיאה בהרשמה');
        return { error: result.error };
      } else if (result?.autoLoggedIn) {
        // User was automatically logged in and navigation is handled
        authLogger.info('Signup and auto-login successful');
        return { error: null, autoLoggedIn: true };
      } else if (result?.switchToLogin) {
        // For cases where auto-login failed but signup succeeded
        authLogger.info('Signup successful, switching to login');
        toast.success('נרשמת בהצלחה! נא להתחבר עם הפרטים שלך');
        return { error: null, switchToLogin: true };
      }
      
      return { error: null, autoLoggedIn: true };
    } catch (err: any) {
      authLogger.error('Auth form signup error', err);
      setError(err?.message || 'שגיאה בהרשמה');
      return { error: err };
    }
  };

  const clearError = () => {
    authLogger.debug('Clearing auth form error');
    setError('');
  };

  return {
    error,
    isSubmitting,
    handleLogin: handleAuthLogin,
    handleSignup: handleAuthSignup,
    clearError,
  };
};
