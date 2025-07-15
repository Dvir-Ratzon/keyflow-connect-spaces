
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTokenManager } from './useTokenManager';
import { authLogger } from '@/utils/logger';

export const useAuthActions = () => {
  const { clearAuthStorage } = useTokenManager();

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      authLogger.info('Starting sign in process');
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        authLogger.debug('Global signout during signin (expected)', { error: err });
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        authLogger.error('Sign in failed', error);
        throw error;
      }

      authLogger.info('Sign in successful', { userId: data.user?.id });

      if (data.user) {
        window.location.href = '/';
      }

      return { error: null };
    } catch (error) {
      authLogger.error('Sign in process failed', error);
      return { error };
    }
  }, []);

  const signUp = useCallback(async (
    email: string,
    password: string,
    fullName: string,
    role: 'contractor' | 'tenant',
    additionalData?: any
  ) => {
    try {
      authLogger.info('Starting signup process');

      const userData = {
        full_name: fullName,
        role: role,
        ...additionalData
      };

      authLogger.debug('Signup user data prepared', { userData });

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: userData
        }
      });

      if (error) {
        authLogger.error('Signup failed', error);
        throw error;
      }

      authLogger.info('Signup successful', { userId: data.user?.id });
      return { error: null };
    } catch (error) {
      authLogger.error('Signup process failed', error);
      return { error };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      authLogger.info('Starting sign out process');
      clearAuthStorage();
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        authLogger.debug('Global signout during logout (expected)', { error: err });
      }
      
      window.location.href = '/auth';
    } catch (error) {
      authLogger.error('Error during sign out', error);
    }
  }, [clearAuthStorage]);

  return {
    signIn,
    signUp,
    signOut,
  };
};
