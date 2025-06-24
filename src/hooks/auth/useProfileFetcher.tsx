
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useProfileFetcher = () => {
  const fetchProfile = useCallback(async (userId: string, retryCount = 0): Promise<Profile | null> => {
    try {
      console.log('useProfileFetcher - Attempting to fetch profile for user:', userId, 'retry:', retryCount);
      
      if (retryCount > 0) {
        await new Promise(resolve => setTimeout(resolve, 500 * retryCount));
      }
      
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('useProfileFetcher - Error fetching profile:', error);
        
        if (retryCount < 5 && (error.code === 'PGRST116' || error.message.includes('timeout') || error.message.includes('connection'))) {
          console.log('useProfileFetcher - Retrying profile fetch in', (retryCount + 1) * 500, 'ms...');
          return new Promise(resolve => {
            setTimeout(async () => {
              const result = await fetchProfile(userId, retryCount + 1);
              resolve(result);
            }, (retryCount + 1) * 500);
          });
        }
        
        if (error.code === 'PGRST116') {
          console.warn('useProfileFetcher - Profile not found for user:', userId);
        }
        
        return null;
      }

      if (data) {
        console.log('useProfileFetcher - Profile loaded successfully:', data);
        console.log('useProfileFetcher - Profile role:', data.role);
        return data;
      } else {
        console.warn('useProfileFetcher - No profile data returned for user:', userId);
        return null;
      }
    } catch (error) {
      console.error('useProfileFetcher - Exception in fetchProfile:', error);
      
      if (retryCount < 5) {
        console.log('useProfileFetcher - Retrying profile fetch due to exception...');
        return new Promise(resolve => {
          setTimeout(async () => {
            const result = await fetchProfile(userId, retryCount + 1);
            resolve(result);
          }, (retryCount + 1) * 500);
        });
      }
      
      return null;
    }
  }, []);
  const fetchProfileWithRetry = useCallback(async (userId: string, expectedRole: string, maxRetries = 15): Promise<Profile | null> => {
    console.log('useProfileFetcher - fetchProfileWithRetry starting for user:', userId);
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`useProfileFetcher - Profile fetch attempt ${attempt}/${maxRetries}`);
      
      try {
        if (attempt > 1) {
          // Increase the delay between retries for better reliability
          const delay = Math.min(1000 * Math.pow(1.3, attempt - 1), 5000);
          console.log(`useProfileFetcher - Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('id, email, full_name, role, phone, company_name, created_at, updated_at')
          .eq('id', userId)
          .single();

        if (profileError) {
          console.error(`useProfileFetcher - Profile fetch attempt ${attempt} failed:`, profileError);
          
          if (profileError.code === 'PGRST116' && attempt >= Math.floor(maxRetries / 2)) {
            console.error('useProfileFetcher - Profile not found after multiple attempts');
            return null;
          }
          
          continue;
        }

        if (!profile) {
          console.warn(`useProfileFetcher - No profile data returned on attempt ${attempt}`);
          continue;
        }

        if (!profile.role) {
          console.warn(`useProfileFetcher - Profile missing role field on attempt ${attempt}:`, profile);
          continue;
        }

        console.log(`useProfileFetcher - Profile fetch successful on attempt ${attempt}:`, profile);
        return profile;
        
      } catch (error) {
        console.error(`useProfileFetcher - Profile fetch attempt ${attempt} threw exception:`, error);
        
        if (attempt === maxRetries) {
          console.error('useProfileFetcher - All profile fetch attempts failed');
          return null;
        }
      }
    }
    
    console.error('useProfileFetcher - Profile fetch failed after all retries');
    return null;
  }, []);

  return {
    fetchProfile,
    fetchProfileWithRetry,
  };
};
