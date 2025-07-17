
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface AnnouncementFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  signedUrl?: string;
  signedUrlExpiry?: number;
}

export const useAnnouncementFiles = (files: AnnouncementFile[]) => {
  const [filesWithUrls, setFilesWithUrls] = useState<AnnouncementFile[]>([]);
  const [loading, setLoading] = useState(false);

  const createSignedUrls = async (filesToUpdate: AnnouncementFile[]) => {
    if (!filesToUpdate.length) return filesToUpdate;
    
    setLoading(true);
    
    try {
      const updatedFiles = await Promise.all(
        filesToUpdate.map(async (file) => {
          try {
            // בדיקה אם יש signed URL תקף
            const now = Date.now();
            if (file.signedUrl && file.signedUrlExpiry && file.signedUrlExpiry > now) {
              return file;
            }

            // יצירת signed URL חדש
            console.log('🔗 [HOOK] Creating signed URL for file:', file.file_name, 'Path:', file.file_url);
            const { data, error } = await supabase.storage
              .from('announcement-files')
              .createSignedUrl(file.file_url, 86400); // 24 hours

            if (error) {
              console.error('❌ [HOOK] Error creating signed URL for file:', file.file_name, error);
              return file;
            }
            
            console.log('✅ [HOOK] Successfully created signed URL for:', file.file_name);

            return {
              ...file,
              signedUrl: data.signedUrl,
              signedUrlExpiry: now + (86400 * 1000), // 24 hours from now
            };
          } catch (error) {
            console.error('Error processing file:', file.file_name, error);
            return file;
          }
        })
      );

      return updatedFiles;
    } catch (error) {
      console.error('Error creating signed URLs:', error);
      return filesToUpdate;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (files.length === 0) {
      setFilesWithUrls([]);
      return;
    }

    createSignedUrls(files).then(setFilesWithUrls);
  }, [files]);

  const refreshSignedUrls = async () => {
    const updatedFiles = await createSignedUrls(filesWithUrls);
    setFilesWithUrls(updatedFiles);
  };

  return {
    files: filesWithUrls,
    loading,
    refreshSignedUrls,
  };
};
