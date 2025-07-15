
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useProfileFetcher = () => {
  const fetchProfile = useCallback(async (userId: string, retryCount = 0): Promise<Profile | null> => {
    try {
      console.log('📊 Fetching profile for user:', userId, 'retry:', retryCount);

      if (retryCount > 0) {
        const delay = Math.min(1000 * retryCount, 3000);
        console.log('⏳ Waiting', delay, 'ms before retry...');
        await new Promise(resolve => setTimeout(resolve, delay));
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('❌ Profile fetch error:', error);

        // Only retry on specific errors and limited times
        if (retryCount < 3 && (
          error.code === 'PGRST116' || 
          error.message.includes('timeout') || 
          error.message.includes('connection')
        )) {
          console.log('🔄 Retrying profile fetch...');
          return fetchProfile(userId, retryCount + 1);
        }

        return null;
      }

      if (data) {
        console.log('✅ Profile loaded successfully:', {
          id: data.id,
          email: data.email,
          role: data.role,
          full_name: data.full_name
        });
        return data;
      }

      return null;
    } catch (error) {
      console.error('💥 Exception in fetchProfile:', error);

      if (retryCount < 3) {
        console.log('🔄 Retrying due to exception...');
        return fetchProfile(userId, retryCount + 1);
      }

      return null;
    }
  }, []);

  return {
    fetchProfile,
  };
};
