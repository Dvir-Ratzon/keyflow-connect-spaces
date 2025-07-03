
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface ContractorBranding {
  id: string;
  company_name?: string;
  company_logo_url?: string;
  company_website?: string;
  company_description?: string;
  company_phone?: string;
  company_address?: string;
  company_email?: string;
  email?: string; // Add email field as fallback
}

export const useContractorBranding = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  const { data: branding, isLoading, error } = useQuery({
    queryKey: ['contractor-branding', profile?.id],
    queryFn: async (): Promise<ContractorBranding | null> => {
      if (!profile?.id || profile.role !== 'contractor') return null;

      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, company_name, company_logo_url, company_website, company_description, company_phone, company_address, company_email')
        .eq('id', profile.id)
        .single();

      if (error) {
        console.error('Error fetching contractor branding:', error);
        throw error;
      }

      // If company_email is not set, use the user's email as fallback
      if (data && !data.company_email && data.email) {
        data.company_email = data.email;
      }

      return data;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const updateBranding = useMutation({
    mutationFn: async (updatedBranding: Partial<ContractorBranding>) => {
      if (!profile?.id) throw new Error('User not authenticated');

      const { data, error } = await supabase
        .from('profiles')
        .update(updatedBranding)
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-branding'] });
      toast.success('פרטי החברה עודכנו בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating contractor branding:', error);
      toast.error('שגיאה בעדכון פרטי החברה');
    },
  });

  const uploadLogo = useMutation({
    mutationFn: async (file: File) => {
      if (!profile?.id) throw new Error('User not authenticated');

      // Create unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}/logo.${fileExt}`;

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('company-logos')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('company-logos')
        .getPublicUrl(fileName);

      // Update profile with logo URL
      const { data, error } = await supabase
        .from('profiles')
        .update({ company_logo_url: urlData.publicUrl })
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-branding'] });
      toast.success('לוגו החברה הועלה בהצלחה');
    },
    onError: (error) => {
      console.error('Error uploading logo:', error);
      toast.error('שגיאה בהעלאת לוגו החברה');
    },
  });

  const deleteLogo = useMutation({
    mutationFn: async () => {
      if (!profile?.id) throw new Error('User not authenticated');

      // Delete from storage - try common extensions
      const extensions = ['jpg', 'png', 'gif', 'webp', 'jpeg'];
      for (const ext of extensions) {
        await supabase.storage
          .from('company-logos')
          .remove([`${profile.id}/logo.${ext}`]);
      }

      // Update profile to remove logo URL
      const { data, error } = await supabase
        .from('profiles')
        .update({ company_logo_url: null })
        .eq('id', profile.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-branding'] });
      toast.success('לוגו החברה נמחק בהצלחה');
    },
    onError: (error) => {
      console.error('Error deleting logo:', error);
      toast.error('שגיאה במחיקת לוגו החברה');
    },
  });

  return {
    branding,
    isLoading,
    error,
    updateBranding,
    uploadLogo,
    deleteLogo,
  };
};
