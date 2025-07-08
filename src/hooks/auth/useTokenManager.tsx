
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export const useTokenManager = () => {
  const handleTokenExpiry = useCallback(async (userRole?: 'contractor' | 'tenant' | 'admin') => {
    console.log('useTokenManager - Token expired, signing out user with role:', userRole);
    try {
      await supabase.auth.signOut();
      toast.error('תקופת ההתחברות פגה. אנא התחבר מחדש.');
      
      // Role-based redirect for token expiry
      const redirectUrl = userRole === 'contractor' ? '/login-contractor' : '/auth';
      console.log('🔄 useTokenManager - Redirecting to:', redirectUrl);
      window.location.href = redirectUrl;
    } catch (error) {
      console.error('useTokenManager - Error handling token expiry:', error);
      // Fallback redirect
      window.location.href = '/auth';
    }
  }, []);

  const setupTokenRefresh = useCallback((session: any, userRole?: 'contractor' | 'tenant' | 'admin') => {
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
              handleTokenExpiry(userRole);
            } else {
              console.log('useTokenManager - Token refresh successful');
            }
          } catch (error) {
            console.error('useTokenManager - Token refresh error:', error);
            handleTokenExpiry(userRole);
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
