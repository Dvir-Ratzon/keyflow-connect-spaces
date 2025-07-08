
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useTokenManager } from './useTokenManager';

export const useAuthActions = () => {
  const { clearAuthStorage } = useTokenManager();

  const signIn = useCallback(async (email: string, password: string) => {
    try {
      console.log('useAuthActions - signIn - Starting sign in process...');
      try {
        await supabase.auth.signOut({ scope: 'global' });
      } catch (err) {
        console.log('useAuthActions - signIn - Signout error (expected):', err);
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('useAuthActions - signIn - Sign in error:', error);
        throw error;
      }

      console.log('useAuthActions - signIn - Sign in successful:', data.user?.id);

      if (data.user) {
        window.location.href = '/';
      }

      return { error: null };
    } catch (error) {
      console.error('useAuthActions - signIn - Sign in failed:', error);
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
      console.log('useAuthActions - signUp - Starting signup process...');

      const userData = {
        full_name: fullName,
        role: role,
        ...additionalData
      };

      console.log('useAuthActions - signUp - Signup userData:', userData);

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/`,
          data: userData
        }
      });

      if (error) {
        console.error('useAuthActions - signUp - Signup error:', error);
        throw error;
      }

      console.log('useAuthActions - signUp - Signup successful:', data);
      return { error: null };
    } catch (error) {
      console.error('useAuthActions - signUp - Signup failed:', error);
      return { error };
    }
  }, []);

  const signOut = useCallback(async (userRole?: 'contractor' | 'tenant' | 'admin') => {
    try {
      console.log('useAuthActions - signOut - Starting sign out process for role:', userRole);
      
      // Store role for redirect before clearing everything
      const redirectUrl = userRole === 'contractor' ? '/login-contractor' : '/auth';
      
      // Clean up auth storage first
      clearAuthStorage();
      
      try {
        await supabase.auth.signOut({ scope: 'global' });
        console.log('useAuthActions - signOut - Supabase signOut completed');
      } catch (err) {
        console.log('useAuthActions - signOut - Signout error (expected):', err);
      }
      
      // Wait a bit for the auth state to clear
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Single redirect based on user role
      console.log('🔄 useAuthActions - Final redirect to:', redirectUrl);
      window.location.href = redirectUrl;
    } catch (error) {
      console.error('useAuthActions - signOut - Error signing out:', error);
      // Fallback redirect
      const fallbackUrl = userRole === 'contractor' ? '/login-contractor' : '/auth';
      window.location.href = fallbackUrl;
    }
  }, [clearAuthStorage]);

  return {
    signIn,
    signUp,
    signOut,
  };
};
