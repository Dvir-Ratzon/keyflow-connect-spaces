
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

interface FormData {
  title: string;
  content: string;
  project_id: string;
  recipient_type: string;
  selected_tenants: string[];
}

const sanitizeFileName = (fileName: string): string => {
  return fileName
    .replace(/[^\w\s.-]/g, '')
    .replace(/\s+/g, '_')
    .replace(/__+/g, '_')
    .substring(0, 100);
};

export const useCreateAnnouncement = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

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
    setUploadProgress(0);
    
    try {
      console.log('Starting announcement creation...');
      
      // יצירת ההודעה תחילה
      let announcementIds: string[] = [];
      if (formData.recipient_type === 'all') {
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

      console.log('Announcements created:', announcementIds);

      // העלאת קבצים - עם טיפול משופר בשגיאות
      let uploadResults = { success: 0, failed: 0, errors: [] as string[] };
      
      if (attachments.length > 0 && announcementIds.length > 0) {
        console.log(`Starting file upload for ${attachments.length} files...`);
        
        const totalOperations = attachments.length * announcementIds.length;
        let completedOperations = 0;

        for (const announcementId of announcementIds) {
          for (const file of attachments) {
            try {
              const sanitizedFileName = sanitizeFileName(file.name);
              const timestamp = Date.now();
              const filePath = `${announcementId}/${timestamp}_${sanitizedFileName}`;
              
              console.log('Uploading file:', filePath);
              
              // העלאת הקובץ
              const { data: uploadData, error: uploadError } = await supabase.storage
                .from('announcement-files')
                .upload(filePath, file, { 
                  upsert: false,
                  contentType: file.type || 'application/octet-stream'
                });
              
              if (uploadError) {
                console.error('Upload error:', uploadError);
                uploadResults.failed++;
                uploadResults.errors.push(`${file.name}: ${uploadError.message}`);
                continue;
              }
              
              // יצירת signed URL לקובץ (תקף ל-24 שעות)
              const { data: urlData, error: urlError } = await supabase.storage
                .from('announcement-files')
                .createSignedUrl(filePath, 86400); // 24 hours
              
              if (urlError) {
                console.error('Signed URL error:', urlError);
                uploadResults.failed++;
                uploadResults.errors.push(`${file.name}: שגיאה ביצירת קישור`);
                continue;
              }
              
              // שמירת רשומה בטבלה עם ה-file path (לא signed URL)
              const { error: fileError } = await supabase
                .from('announcement_files')
                .insert({
                  announcement_id: announcementId,
                  file_url: filePath, // שמירת path במקום signed URL
                  file_name: file.name,
                  file_type: file.type,
                  file_size: file.size,
                  uploaded_by: profile.id,
                });
              
              if (fileError) {
                console.error('File record error:', fileError);
                uploadResults.failed++;
                uploadResults.errors.push(`${file.name}: שגיאה בשמירת פרטי הקובץ`);
              } else {
                uploadResults.success++;
                console.log('File uploaded successfully:', file.name);
              }
              
            } catch (fileError) {
              console.error('Error processing file:', file.name, fileError);
              uploadResults.failed++;
              uploadResults.errors.push(`${file.name}: שגיאה כללית`);
            }
            
            completedOperations++;
            setUploadProgress((completedOperations / totalOperations) * 100);
          }
        }

        // הודעות על תוצאות העלאת הקבצים
        if (uploadResults.success > 0 && uploadResults.failed === 0) {
          console.log(`All ${uploadResults.success} files uploaded successfully`);
        } else if (uploadResults.success > 0 && uploadResults.failed > 0) {
          toast.warning(`${uploadResults.success} קבצים הועלו בהצלחה, ${uploadResults.failed} נכשלו`, {
            description: uploadResults.errors.slice(0, 3).join(', ')
          });
        } else if (uploadResults.failed > 0) {
          toast.error(`העלאת הקבצים נכשלה (${uploadResults.failed} קבצים)`, {
            description: uploadResults.errors.slice(0, 2).join(', ')
          });
        }
      }

      // Enhanced cache invalidation after successful creation
      console.log('🔄 Starting cache invalidation after announcement creation...');
      try {
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ['contractor-announcements'] }),
          queryClient.invalidateQueries({ queryKey: ['announcement-file-counts'] }),
          queryClient.invalidateQueries({ queryKey: ['contractor-projects'] })
        ]);
        
        // Force refetch to ensure immediate updates
        await queryClient.refetchQueries({ 
          queryKey: ['contractor-announcements', profile.id],
          type: 'active' 
        });
        
        console.log('✅ Cache invalidation completed successfully');
      } catch (cacheError) {
        console.error('❌ Error during cache invalidation:', cacheError);
        // Don't fail the entire operation due to cache issues
      }

      // הודעת הצלחה
      const recipientMessage = formData.recipient_type === 'all' 
        ? 'הודעה נשלחה לכל הדיירים בפרויקט'
        : `הודעה נשלחה ל-${formData.selected_tenants.length} דיירים`;
      
      const attachmentMessage = attachments.length > 0 
        ? ` (${uploadResults.success}/${attachments.length} קבצים הועלו בהצלחה)`
        : '';

      toast.success('הודעה נוצרה בהצלחה', {
        description: recipientMessage + attachmentMessage
      });

      console.log('Announcement creation completed successfully');
      return true;

    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error('אירעה שגיאה ביצירת ההודעה', {
        description: error instanceof Error ? error.message : 'נסה שוב או פנה לתמיכה'
      });
      return false;
    } finally {
      setLoading(false);
      setUploadProgress(0);
    }
  };

  return { 
    createAnnouncement, 
    loading, 
    uploadProgress 
  };
};
