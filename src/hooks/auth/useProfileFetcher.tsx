
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { authLogger } from '@/utils/logger';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useProfileFetcher = () => {
  const fetchProfile = useCallback(async (userId: string, retryCount = 0): Promise<Profile | null> => {
    try {
      authLogger.debug('Fetching profile for user', { userId, retryCount });

      if (retryCount > 0) {
        const delay = Math.min(1000 * retryCount, 3000);
        authLogger.debug('Waiting before retry', { delay, retryCount });
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        authLogger.error('Profile fetch error', error, { userId, retryCount });

        // Only retry on specific errors and limited times
        if (retryCount < 3 && (
          error.code === 'PGRST116' || 
          error.message.includes('timeout') || 
          error.message.includes('connection')
        )) {
          authLogger.debug('Retrying profile fetch', { userId, retryCount });
          return fetchProfile(userId, retryCount + 1);
        }

        return null;
      }

      if (data) {
        authLogger.info('Profile loaded successfully', {
          id: data.id,
          email: data.email,
          role: data.role,
          full_name: data.full_name
        });
        return data;
      }

      return null;
    } catch (error) {
      authLogger.error('Exception in fetchProfile', error, { userId, retryCount });

      if (retryCount < 3) {
        authLogger.debug('Retrying due to exception', { userId, retryCount });
        return fetchProfile(userId, retryCount + 1);
      }

      return null;
    }
  }, []);

  return {
    fetchProfile,
  };
};
