
import { authLogger } from '@/utils/logger';

export const useTokenManager = () => {
  const clearAuthStorage = () => {
    try {
      authLogger.debug('Clearing auth storage');
      
      // Clear localStorage items
      const keysToRemove = [
        'supabase.auth.token',
        'sb-supabase-auth-token',
        'auth-token',
        'user-session'
      ];
      
      keysToRemove.forEach(key => {
        localStorage.removeItem(key);
        authLogger.debug('Removed localStorage key', { key });
      });
      
      // Clear sessionStorage items
      keysToRemove.forEach(key => {
        sessionStorage.removeItem(key);
        authLogger.debug('Removed sessionStorage key', { key });
      });
      
      authLogger.info('Auth storage cleared successfully');
    } catch (error) {
      authLogger.error('Error clearing auth storage', error);
    }
  };

  const getStoredToken = () => {
    try {
      const token = localStorage.getItem('supabase.auth.token') || 
                   localStorage.getItem('sb-supabase-auth-token');
      
      authLogger.debug('Retrieved stored token', { hasToken: !!token });
      return token;
    } catch (error) {
      authLogger.error('Error retrieving stored token', error);
      return null;
    }
  };

  return {
    clearAuthStorage,
    getStoredToken,
  };
};
