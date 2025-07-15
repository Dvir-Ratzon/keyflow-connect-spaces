
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useTokenManager = () => {
  const handleTokenExpiry = useCallback(async () => {
    console.log('useTokenManager - Token expired, signing out user');
    try {
      await supabase.auth.signOut();
      toast.error('תקופת ההתחברות פגה. אנא התחבר מחדש.');
      window.location.href = '/auth';
    } catch (error) {
      console.error('useTokenManager - Error handling token expiry:', error);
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
            console.log('useTokenManager - Refreshing session token...');
            const { data, error } = await supabase.auth.refreshSession();
            if (error) {
              console.error('useTokenManager - Token refresh failed:', error);
              handleTokenExpiry();
            } else {
              console.log('useTokenManager - Token refresh successful');
            }
          } catch (error) {
            console.error('useTokenManager - Token refresh error:', error);
            handleTokenExpiry();
          }
        }, refreshTime);
      }
    }

    return refreshTimer;
  }, [handleTokenExpiry]);

  const clearAuthStorage = useCallback(() => {
    console.log('useTokenManager - Clearing auth state from storage...');
    localStorage.removeItem('supabase.auth.token');
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith('supabase.auth.') || key.includes('sb-')) {
        localStorage.removeItem(key);
      }
    });
  }, []);

  return {
    handleTokenExpiry,
    setupTokenRefresh,
    clearAuthStorage,
  };
};
