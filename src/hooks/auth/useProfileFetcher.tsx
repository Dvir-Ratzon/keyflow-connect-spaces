
import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

export const useProfileFetcher = () => {
  const fetchProfile = useCallback(async (userId: string, retryCount = 0): Promise<Profile | null> => {
    try {
      console.log('📊 Fetching profile for user:', userId, 'retry:', retryCount);

      if (retryCount > 0) {
        const delay = Math.min(500 * Math.pow(1.5, retryCount), 3000);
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

        // Retry on specific errors
        if (retryCount < 5 && (
          error.code === 'PGRST116' || 
          error.message.includes('timeout') || 
          error.message.includes('connection')
        )) {
          console.log('🔄 Retrying profile fetch...');
          return fetchProfile(userId, retryCount + 1);
        }

        if (error.code === 'PGRST116') {
          console.warn('⚠️ Profile not found for user:', userId);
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
      } else {
        console.warn('⚠️ No profile data returned for user:', userId);
        return null;
      }
    } catch (error) {
      console.error('💥 Exception in fetchProfile:', error);

      if (retryCount < 5) {
        console.log('🔄 Retrying due to exception...');
        return fetchProfile(userId, retryCount + 1);
      }

      return null;
    }
  }, []);

  const fetchProfileWithRetry = useCallback(async (userId: string, expectedRole: string, maxRetries = 15): Promise<Profile | null> => {
    console.log('🔍 Starting profile fetch with retry for user:', userId);

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      console.log(`🔄 Profile fetch attempt ${attempt}/${maxRetries}`);

      try {
        if (attempt > 1) {
          // Exponential backoff with max delay
          const delay = Math.min(800 * Math.pow(1.3, attempt - 1), 4000);
          console.log(`⏳ Waiting ${delay}ms before retry...`);
          await new Promise(resolve => setTimeout(resolve, delay));
        }

        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select(`
            id, 
            email, 
            full_name, 
            role, 
            phone, 
            company_name, 
            company_logo_url,
            company_website,
            company_description,
            company_phone,
            company_address,
            preferred_language,
            timezone,
            last_login_at,
            created_at, 
            updated_at
          `)
          .eq('id', userId)
          .single();

        if (profileError) {
          console.error(`❌ Profile fetch attempt ${attempt} failed:`, profileError);

          // If profile not found after half the attempts, it probably doesn't exist
          if (profileError.code === 'PGRST116' && attempt >= Math.floor(maxRetries / 2)) {
            console.error('❌ Profile not found after multiple attempts');
            return null;
          }

          continue;
        }

        if (!profile) {
          console.warn(`⚠️ No profile data returned on attempt ${attempt}`);
          continue;
        }

        if (!profile.role) {
          console.warn(`⚠️ Profile missing role field on attempt ${attempt}:`, profile);
          continue;
        }

        console.log(`✅ Profile fetch successful on attempt ${attempt}:`, {
          id: profile.id,
          email: profile.email,
          role: profile.role,
          full_name: profile.full_name
        });
        
        return profile;

      } catch (error) {
        console.error(`💥 Profile fetch attempt ${attempt} threw exception:`, error);

        if (attempt === maxRetries) {
          console.error('❌ All profile fetch attempts failed');
          return null;
        }
      }
    }

    console.error('❌ Profile fetch failed after all retries');
    return null;
  }, []);

  return {
    fetchProfile,
    fetchProfileWithRetry,
  };
};
