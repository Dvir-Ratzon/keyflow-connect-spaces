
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
      const { data, error } = await supabase
        .from('system_branding')
        .select('id, logo_url, favicon_url')
        .single();

      if (error) {
        console.error('Error fetching system branding:', error);
        return null;
      }

      return data;
    },
  });

  return {
    branding,
    isLoading,
    error,
  };
};
