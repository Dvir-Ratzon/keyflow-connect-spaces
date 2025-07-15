
import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { authLogger } from '@/utils/logger';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useProfileFetcher = () => {
  const [isLoading, setIsLoading] = useState(false);

  const fetchProfile = async (userId: string): Promise<Profile | null> => {
    if (!userId) {
      authLogger.warn('No user ID provided for profile fetch');
      return null;
    }

    setIsLoading(true);
    authLogger.debug('Fetching user profile', { userId });

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        authLogger.error('Profile fetch failed', error, { userId });
        return null;
      }

      if (!data) {
        authLogger.warn('No profile data found', { userId });
        return null;
      }

      authLogger.info('Profile fetched successfully', {
        userId: data.id,
        role: data.role,
        email: data.email,
        fullName: data.full_name
      });

      return data;
    } catch (error) {
      authLogger.error('Exception during profile fetch', error, { userId });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const updateLastLogin = async (userId: string) => {
    if (!userId) {
      authLogger.warn('No user ID provided for last login update');
      return;
    }

    try {
      authLogger.debug('Updating last login timestamp', { userId });
      
      const { error } = await supabase
        .from('profiles')
        .update({
          last_login_at: new Date().toISOString()
        })
        .eq('id', userId);

      if (error) {
        authLogger.error('Failed to update last login', error, { userId });
      } else {
        authLogger.debug('Last login updated successfully', { userId });
      }
    } catch (error) {
      authLogger.error('Exception during last login update', error, { userId });
    }
  };

  return {
    fetchProfile,
    updateLastLogin,
    isLoading,
  };
};
