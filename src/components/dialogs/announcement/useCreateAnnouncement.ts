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

  const createAnnouncement = async (formData: FormData, attachments: File[] = []) => {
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
      let announcementIds: string[] = [];
      if (formData.recipient_type === 'all') {
        // Create announcement for all tenants
        const { data, error } = await supabase
          .from('announcements')
          .insert({
            title: formData.title.trim(),
            content: formData.content.trim(),
            project_id: formData.project_id,
            contractor_id: profile.id,
            target_tenant_id: null,
          })
          .select('id');
        if (error) throw error;
        if (data && data[0]?.id) announcementIds = [data[0].id];
      } else {
        // Create individual announcements for selected tenants
        const announcementData = formData.selected_tenants.map(tenantId => ({
          title: formData.title.trim(),
          content: formData.content.trim(),
          project_id: formData.project_id,
          contractor_id: profile.id,
          target_tenant_id: tenantId,
        }));
        const { data, error } = await supabase
          .from('announcements')
          .insert(announcementData)
          .select('id');
        if (error) throw error;
        if (data) announcementIds = data.map((a: any) => a.id);
      }

      // העלאת קבצים לכל הודעה
      if (attachments.length > 0 && announcementIds.length > 0) {
        for (const announcementId of announcementIds) {
          for (const file of attachments) {
            const filePath = `${announcementId}/${Date.now()}_${file.name}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
              .from('announcement-files')
              .upload(filePath, file, { upsert: true });
            if (uploadError) throw uploadError;
            const fileUrl = uploadData?.path ? uploadData.path : filePath;
            // שמור רשומה בטבלת announcement_files
            const { error: fileError } = await supabase
              .from('announcement_files')
              .insert({
                announcement_id: announcementId,
                file_url: fileUrl,
                file_name: file.name,
                file_type: file.type,
                file_size: file.size,
                uploaded_by: profile.id,
              });
            if (fileError) throw fileError;
          }
        }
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
