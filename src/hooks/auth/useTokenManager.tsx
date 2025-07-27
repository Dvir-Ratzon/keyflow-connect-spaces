
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { authLogger } from '@/utils/logger';
import { logSecurityEvent } from '@/utils/security';

export const useTokenManager = () => {
  const handleTokenExpiry = useCallback(async () => {
    authLogger.warn('Token expired, signing out user');
    logSecurityEvent('Token expired', { action: 'force_signout' });
    
    try {
      // Enhanced cleanup for security
      await supabase.auth.signOut({ scope: 'global' });
      clearAuthStorage();
      toast.error('תקופת ההתחברות פגה. אנא התחבר מחדש.');
      window.location.href = '/auth';
    } catch (error) {
      authLogger.error('Error handling token expiry', error);
      clearAuthStorage();
      window.location.href = '/auth';
    }
  }, []);

  const setupTokenRefresh = useCallback((session: any) => {
    let refreshTimer: NodeJS.Timeout;
    
    if (session?.expires_at) {
      const now = Math.floor(Date.now() / 1000);
      const refreshTime = (session.expires_at - now - 300) * 1000;
      
      if (refreshTime > 0) {
        refreshTimer = setTimeout(async () => {
          try {
            authLogger.info('Refreshing session token');
            const { data, error } = await supabase.auth.refreshSession();
            if (error) {
              authLogger.error('Token refresh failed', error);
              handleTokenExpiry();
            } else {
              authLogger.info('Token refresh successful');
            }
          } catch (error) {
            authLogger.error('Token refresh error', error);
            handleTokenExpiry();
          }
        }, refreshTime);
      }
    }

    return refreshTimer;
  }, [handleTokenExpiry]);

  const clearAuthStorage = useCallback(() => {
    authLogger.info('Clearing auth state from storage');
    logSecurityEvent('Auth storage cleared', { action: 'manual_cleanup' });
    
    // Clear all authentication-related storage
    localStorage.removeItem('supabase.auth.token');
    sessionStorage.clear();
    
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-') || key.includes('auth.')) {
        localStorage.removeItem(key);
      }
    });
    
    // Clear any cached user data
    localStorage.removeItem('user-profile');
    localStorage.removeItem('user-preferences');
  }, []);

  return {
    handleTokenExpiry,
    setupTokenRefresh,
    clearAuthStorage,
  };
};
