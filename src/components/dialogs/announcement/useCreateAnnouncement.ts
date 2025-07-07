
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

// פונקציה לניקוי שמות קבצים
const sanitizeFileName = (fileName: string): string => {
  // המרת תווים עברית ותווים מיוחדים
  return fileName
    .replace(/[^\w\s.-]/g, '') // הסרת תווים מיוחדים
    .replace(/\s+/g, '_') // החלפת רווחים בקווים תחתונים
    .replace(/[א-ת]/g, 'file') // החלפת תווים עברית במילה "file"
    .replace(/__+/g, '_') // הסרת קווים תחתונים כפולים
    .substring(0, 100); // הגבלת אורך השם
};

export const useCreateAnnouncement = () => {
  const { profile } = useAuth();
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
        if (error) {
          console.error('Error creating announcement:', error);
          throw error;
        }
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
        if (error) {
          console.error('Error creating announcements:', error);
          throw error;
        }
        if (data) announcementIds = data.map((a: any) => a.id);
      }

      console.log('Announcements created:', announcementIds);

      // העלאת קבצים - אם יש קבצים מצורפים
      if (attachments.length > 0 && announcementIds.length > 0) {
        console.log(`Starting file upload for ${attachments.length} files...`);
        
        let successfulUploads = 0;
        let failedUploads = 0;
        const totalFiles = attachments.length * announcementIds.length;

        for (const announcementId of announcementIds) {
          for (const file of attachments) {
            try {
              // ניקוי שם הקובץ
              const sanitizedFileName = sanitizeFileName(file.name);
              const timestamp = Date.now();
              const filePath = `${announcementId}/${timestamp}_${sanitizedFileName}`;
              
              console.log('Uploading file:', filePath, 'Original name:', file.name);
              
              const { data: uploadData, error: uploadError } = await supabase.storage
                .from('announcement-files')
                .upload(filePath, file, { 
                  upsert: true,
                  contentType: file.type
                });
              
              if (uploadError) {
                console.error('Upload error:', uploadError);
                failedUploads++;
                // המשך לקובץ הבא במקום להפסיק הכל
                continue;
              }
              
              // קבלת URL ציבורי לקובץ
              const { data: urlData } = supabase.storage
                .from('announcement-files')
                .getPublicUrl(filePath);
              
              // שמירת רשומה בטבלת announcement_files
              const { error: fileError } = await supabase
                .from('announcement_files')
                .insert({
                  announcement_id: announcementId,
                  file_url: urlData.publicUrl,
                  file_name: file.name, // שמירת השם המקורי לתצוגה
                  file_type: file.type,
                  file_size: file.size,
                  uploaded_by: profile.id,
                });
              
              if (fileError) {
                console.error('File record error:', fileError);
                failedUploads++;
              } else {
                successfulUploads++;
                console.log('File uploaded successfully:', file.name);
              }
              
              // עדכון התקדמות
              const progress = ((successfulUploads + failedUploads) / totalFiles) * 100;
              setUploadProgress(progress);
              
            } catch (fileError) {
              console.error('Error processing file:', file.name, fileError);
              failedUploads++;
            }
          }
        }

        // הודעה על תוצאות העלאת הקבצים
        if (successfulUploads > 0 && failedUploads === 0) {
          console.log(`All ${successfulUploads} files uploaded successfully`);
        } else if (successfulUploads > 0 && failedUploads > 0) {
          toast.warning(`${successfulUploads} קבצים הועלו בהצלחה, ${failedUploads} נכשלו`);
        } else if (failedUploads > 0) {
          toast.error(`כל ${failedUploads} הקבצים נכשלו בהעלאה`);
        }
      }

      // הודעת הצלחה
      const recipientMessage = formData.recipient_type === 'all' 
        ? 'הודעתך נשלחה לכל הדיירים בפרויקט'
        : `הודעתך נשלחה ל-${formData.selected_tenants.length} דיירים`;
      
      const attachmentMessage = attachments.length > 0 
        ? ` עם ${attachments.length} קבצים מצורפים`
        : '';

      toast.success('הודעה נוצרה בהצלחה', {
        description: recipientMessage + attachmentMessage
      });

      console.log('Announcement creation completed successfully');
      return true;

    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error('אירעה שגיאה ביצירת ההודעה', {
        description: 'נסה שוב או פנה לתמיכה'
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
