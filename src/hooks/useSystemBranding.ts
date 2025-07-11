
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export interface SystemBranding {
  id: string;
  logo_url?: string;
  favicon_url?: string;
}

export const useSystemBranding = () => {
  const { data: branding, isLoading, error } = useQuery({
    queryKey: ['system-branding'],
    queryFn: async (): Promise<SystemBranding | null> => {
      console.log('🔍 useSystemBranding - Fetching system branding...');
      
      const { data, error } = await supabase
        .from('system_branding')
        .select('id, logo_url, favicon_url')
        .maybeSingle(); // Changed from .single() to .maybeSingle()

      if (error) {
        console.error('❌ useSystemBranding - Error fetching system branding:', error);
        return null;
      }

      console.log('✅ useSystemBranding - System branding data:', data);
      return data;
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes (changed from cacheTime to gcTime)
  });

  return {
    branding,
    isLoading,
    error,
  };
};
