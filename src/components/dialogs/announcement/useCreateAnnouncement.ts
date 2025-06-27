
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface FormData {
  title: string;
  content: string;
  project_id: string;
  recipient_type: string;
  selected_tenants: string[];
}

export const useCreateAnnouncement = () => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);

  const createAnnouncement = async (formData: FormData) => {
    if (!profile?.id || !formData.title.trim() || !formData.content.trim() || !formData.project_id) {
      toast.error('נדרשים כל השדות החובה');
      return false;
    }

    if (formData.recipient_type === 'specific' && formData.selected_tenants.length === 0) {
      toast.error('יש לבחור לפחות דייר אחד');
      return false;
    }

    setLoading(true);
    try {
      if (formData.recipient_type === 'all') {
        // Create announcement for all tenants
        const { error } = await supabase
          .from('announcements')
          .insert({
            title: formData.title.trim(),
            content: formData.content.trim(),
            project_id: formData.project_id,
            contractor_id: profile.id,
            target_tenant_id: null,
          });

        if (error) throw error;
      } else {
        // Create individual announcements for selected tenants
        const announcementData = formData.selected_tenants.map(tenantId => ({
          title: formData.title.trim(),
          content: formData.content.trim(),
          project_id: formData.project_id,
          contractor_id: profile.id,
          target_tenant_id: tenantId,
        }));

        const { error } = await supabase
          .from('announcements')
          .insert(announcementData);

        if (error) throw error;
      }

      toast.success('הודעה נוצרה בהצלחה', {
        description: formData.recipient_type === 'all' 
          ? 'הודעתך נשלחה לכל הדיירים בפרויקט'
          : `הודעתך נשלחה ל-${formData.selected_tenants.length} דיירים`
      });

      return true;
    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error('אירעה שגיאה ביצירת ההודעה');
      return false;
    } finally {
      setLoading(false);
    }
  };

  return { createAnnouncement, loading };
};
