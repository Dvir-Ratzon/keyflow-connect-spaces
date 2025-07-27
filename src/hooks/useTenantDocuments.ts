
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useTenantProject } from '@/hooks/useTenantProject';
import { toast } from 'sonner';

export interface TenantDocument {
  id: string;
  tenant_id: string;
  project_id: string;
  folder_name: string;
  title: string;
  description?: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  original_filename?: string;
  created_at: string;
  updated_at: string;
  signedUrl?: string;
  signedUrlExpiry?: number;
}

// ASCII mapping for Hebrew folder names to avoid storage path issues
const FOLDER_ASCII_MAPPING: Record<string, string> = {
  'מסמכים כלליים': 'general-documents',
  'חוזים': 'contracts',
  'קבלות': 'receipts',
  'תכתובות': 'correspondence',
  'אחריות': 'warranty',
  'מסמכים אישיים': 'personal-documents',
  'תחזוקה': 'maintenance',
  'ביטוח': 'insurance',
  'הוראות': 'instructions',
  'רישיונות': 'licenses'
};

// Helper function to get ASCII folder name for storage
const getAsciiFolderName = (hebrewName: string): string => {
  const asciiName = FOLDER_ASCII_MAPPING[hebrewName];
  if (asciiName) {
    return asciiName;
  }
  
  // Fallback: create a safe ASCII name for custom folders
  return hebrewName
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .toLowerCase()
    .substring(0, 50) + '-' + Date.now().toString().slice(-6); // Add timestamp for uniqueness
};

export const useTenantDocuments = (folderName?: string) => {
  const { profile } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();

  // Debug logging
  console.log('🔍 useTenantDocuments Debug:', {
    folderName,
    profile: profile ? { id: profile.id, role: profile.role } : null,
    projectData: projectData ? { id: projectData.id, name: projectData.name } : null,
    hasAuth: !!profile?.id,
    hasProject: !!projectData?.id
  });

  const createSignedUrls = async (documents: TenantDocument[]) => {
    if (!documents.length) return documents;
    
    try {
      const updatedDocuments = await Promise.all(
        documents.map(async (doc) => {
          try {
            // Check if we have a valid signed URL
            const now = Date.now();
            if (doc.signedUrl && doc.signedUrlExpiry && doc.signedUrlExpiry > now) {
              return doc;
            }

            // Extract file path from the stored URL
            const urlParts = doc.file_url.split('/');
            const filePath = urlParts.slice(-3).join('/'); // Get tenant_id/folder/filename.ext

            console.log('🔗 Creating signed URL for document:', doc.title, 'Path:', filePath);
            
            const { data, error } = await supabase.storage
              .from('tenant-documents')
              .createSignedUrl(filePath, 86400); // 24 hours

            if (error) {
              console.error('❌ Error creating signed URL for document:', doc.title, error);
              return doc;
            }
            
            console.log('✅ Successfully created signed URL for:', doc.title);

            return {
              ...doc,
              signedUrl: data.signedUrl,
              signedUrlExpiry: now + (86400 * 1000), // 24 hours from now
            };
          } catch (error) {
            console.error('Error processing document:', doc.title, error);
            return doc;
          }
        })
      );

      return updatedDocuments;
    } catch (error) {
      console.error('Error creating signed URLs:', error);
      return documents;
    }
  };

  const documentsQuery = useQuery({
    queryKey: ['tenant-documents', profile?.id, projectData?.id, folderName],
    queryFn: async () => {
      if (!profile?.id || !projectData?.id) return [];

      let query = supabase
        .from('tenant_documents')
        .select('*')
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id);

      if (folderName) {
        query = query.eq('folder_name', folderName);
      }

      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching documents:', error);
        throw error;
      }

      const documents = data as TenantDocument[];
      return await createSignedUrls(documents);
    },
    enabled: !!profile?.id && !!projectData?.id,
  });

  const uploadDocument = useMutation({
    mutationFn: async ({
      file,
      folderName,
      title,
      description,
    }: {
      file: File;
      folderName: string;
      title: string;
      description?: string;
    }) => {
      console.log('🚀 Starting document upload:', {
        fileName: file.name,
        fileSize: file.size,
        fileType: file.type,
        folderName,
        title,
        profile: profile ? { id: profile.id } : null,
        projectData: projectData ? { id: projectData.id } : null
      });

      if (!profile?.id || !projectData?.id) {
        console.error('❌ Upload failed: Missing user or project data', {
          hasProfile: !!profile?.id,
          hasProject: !!projectData?.id
        });
        throw new Error('Missing user or project data');
      }

      // Create unique filename with tenant ID prefix and ASCII folder name
      const fileExt = file.name.split('.').pop();
      const asciiFolderName = getAsciiFolderName(folderName);
      const fileName = `${profile.id}/${asciiFolderName}/${Date.now()}.${fileExt}`;
      
      console.log('🗂️ Folder name mapping:', { 
        original: folderName, 
        ascii: asciiFolderName, 
        finalPath: fileName 
      });

      // Upload file to storage
      console.log('📤 Uploading to storage:', { fileName, bucket: 'tenant-documents' });
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('tenant-documents')
        .upload(fileName, file);

      if (uploadError) {
        console.error('❌ Storage upload error:', uploadError);
        throw uploadError;
      }

      console.log('✅ Storage upload successful:', uploadData);

      // Save document metadata to database with the storage path
      const { data, error } = await supabase
        .from('tenant_documents')
        .insert({
          tenant_id: profile.id,
          project_id: projectData.id,
          folder_name: folderName,
          title: title,
          description: description,
          file_url: fileName, // Store the path, not the public URL
          file_type: file.type,
          file_size: file.size,
          original_filename: file.name,
        })
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-folders'] });
      toast.success('המסמך הועלה בהצלחה');
    },
    onError: (error: any) => {
      console.error('❌ Upload failed:', error);
      
      // Enhanced error messaging based on error type
      let errorMessage = 'שגיאה בהעלאת המסמך';
      
      if (error.message?.includes('Missing user or project data')) {
        errorMessage = 'שגיאה: נתוני המשתמש או הפרויקט חסרים. נסה להתחבר מחדש';
      } else if (error.message?.includes('storage')) {
        errorMessage = 'שגיאה בשמירת הקובץ. בדוק את גודל הקובץ וסוג הקובץ';
      } else if (error.message?.includes('permission') || error.message?.includes('unauthorized')) {
        errorMessage = 'שגיאה: אין לך הרשאה להעלות קבצים. פנה למנהל המערכת';
      } else if (error.message) {
        errorMessage = 'שגיאה: ' + error.message;
      }
      
      toast.error(errorMessage);
    },
  });

  // Update document function
  const updateDocument = useMutation({
    mutationFn: async ({ documentId, title, description }: { documentId: string; title: string; description?: string }) => {
      console.log('Updating document:', documentId, { title, description });
      
      const { data, error } = await supabase
        .from('tenant_documents')
        .update({
          title: title.trim(),
          description: description?.trim() || null,
          updated_at: new Date().toISOString()
        })
        .eq('id', documentId)
        .select()
        .single();

      if (error) {
        console.error('Error updating document:', error);
        throw new Error('שגיאה בעדכון המסמך');
      }

      console.log('Document updated successfully:', data);
      return data;
    },
    onSuccess: () => {
      console.log('Document update successful, invalidating queries');
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      toast.success('המסמך עודכן בהצלחה');
    },
    onError: (error) => {
      console.error('Document update failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'שגיאה בעדכון המסמך';
      toast.error(errorMessage);
    },
  });

  const deleteDocument = useMutation({
    mutationFn: async (documentId: string) => {
      // First get the document to find the file path
      const { data: document, error: fetchError } = await supabase
        .from('tenant_documents')
        .select('file_url')
        .eq('id', documentId)
        .single();

      if (fetchError) throw fetchError;

      // Extract file path from URL
      const filePath = document.file_url.split('/').slice(-3).join('/');

      // Delete from storage
      const { error: storageError } = await supabase.storage
        .from('tenant-documents')
        .remove([filePath]);

      if (storageError) {
        console.error('Storage deletion error:', storageError);
      }

      // Delete from database
      const { error } = await supabase
        .from('tenant_documents')
        .delete()
        .eq('id', documentId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      toast.success('המסמך נמחק בהצלחה');
    },
    onError: (error: any) => {
      console.error('Delete failed:', error);
      toast.error('שגיאה במחיקת המסמך: ' + (error.message || 'שגיאה לא ידועה'));
    },
  });

  const deleteFolder = useMutation({
    mutationFn: async (folderName: string) => {
      if (!profile?.id || !projectData?.id) {
        throw new Error('Missing user or project data');
      }

      // Get all documents in the folder
      const { data: documents, error: fetchError } = await supabase
        .from('tenant_documents')
        .select('file_url')
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id)
        .eq('folder_name', folderName);

      if (fetchError) throw fetchError;

      // Delete all files from storage
      if (documents.length > 0) {
        const filePaths = documents.map(doc => doc.file_url.split('/').slice(-3).join('/'));
        
        const { error: storageError } = await supabase.storage
          .from('tenant-documents')
          .remove(filePaths);

        if (storageError) {
          console.error('Storage deletion error:', storageError);
        }
      }

      // Delete all documents from database
      const { error: documentsError } = await supabase
        .from('tenant_documents')
        .delete()
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id)
        .eq('folder_name', folderName);

      if (documentsError) throw documentsError;

      // Delete folder from tenant_folders table
      const { error: folderError } = await supabase
        .from('tenant_folders')
        .delete()
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id)
        .eq('name', folderName);

      if (folderError) throw folderError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-folders'] });
      toast.success('התיקיה נמחקה בהצלחה');
    },
    onError: (error: any) => {
      console.error('Delete folder failed:', error);
      toast.error('שגיאה במחיקת התיקיה: ' + (error.message || 'שגיאה לא ידועה'));
    },
  });

  const downloadDocument = async (document: TenantDocument) => {
    try {
      let downloadUrl = document.signedUrl;
      
      // If no signed URL or expired, create a new one
      if (!downloadUrl || !document.signedUrlExpiry || document.signedUrlExpiry <= Date.now()) {
        const urlParts = document.file_url.split('/');
        const filePath = urlParts.length > 3 ? urlParts.slice(-3).join('/') : document.file_url;
        
        const { data, error } = await supabase.storage
          .from('tenant-documents')
          .createSignedUrl(filePath, 3600); // 1 hour for download

        if (error) {
          throw new Error('Failed to create download URL');
        }
        
        downloadUrl = data.signedUrl;
      }

      const response = await fetch(downloadUrl);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const link = window.document.createElement('a');
      link.href = url;
      link.download = document.original_filename || document.title;
      window.document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast.success('הורדת המסמך החלה');
    } catch (error) {
      console.error('Download failed:', error);
      toast.error('שגיאה בהורדת המסמך');
    }
  };

  const refreshSignedUrls = async () => {
    const currentDocuments = documentsQuery.data || [];
    const updatedDocuments = await createSignedUrls(currentDocuments);
    queryClient.setQueryData(['tenant-documents', profile?.id, projectData?.id, folderName], updatedDocuments);
  };

  return {
    documents: documentsQuery.data || [],
    isLoading: documentsQuery.isLoading,
    error: documentsQuery.error,
    uploadDocument: uploadDocument.mutate,
    isUploading: uploadDocument.isPending,
    updateDocument,
    deleteDocument: deleteDocument.mutate,
    isDeleting: deleteDocument.isPending,
    deleteFolder: deleteFolder.mutate,
    isDeletingFolder: deleteFolder.isPending,
    downloadDocument,
    refreshSignedUrls,
    refetch: documentsQuery.refetch,
  };
};

export const useTenantFolders = () => {
  const { profile } = useAuth();
  const { data: projectData } = useTenantProject();
  const queryClient = useQueryClient();

  // Debug logging
  console.log('📁 useTenantFolders Debug:', {
    profile: profile ? { id: profile.id, role: profile.role } : null,
    projectData: projectData ? { id: projectData.id, name: projectData.name } : null,
    hasAuth: !!profile?.id,
    hasProject: !!projectData?.id
  });

  const foldersQuery = useQuery({
    queryKey: ['tenant-folders', profile?.id, projectData?.id],
    queryFn: async () => {
      if (!profile?.id || !projectData?.id) {
        console.log('⏹️ Folders query skipped: Missing profile or project');
        return [];
      }

      console.log('📂 Fetching folders for:', { tenantId: profile.id, projectId: projectData.id });

      // First, ensure default folders exist
      try {
        await supabase.rpc('ensure_default_tenant_folders', {
          tenant_uuid: profile.id,
          project_uuid: projectData.id
        });
        console.log('✅ Default folders ensured');
      } catch (error) {
        console.warn('⚠️ Failed to ensure default folders:', error);
      }

      // Get existing folders from tenant_folders table
      const { data: existingFolders, error: foldersError } = await supabase
        .from('tenant_folders')
        .select('name')
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id);

      if (foldersError) {
        console.error('❌ Error fetching folders:', foldersError);
        throw foldersError;
      }

      console.log('📁 Found existing folders:', existingFolders);

      // Get document counts for each folder
      const { data: documents, error: documentsError } = await supabase
        .from('tenant_documents')
        .select('folder_name')
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id);

      if (documentsError) {
        console.error('Error fetching documents:', documentsError);
        throw documentsError;
      }

      // Count documents in each folder
      const documentCounts = documents.reduce((acc: Record<string, number>, doc) => {
        acc[doc.folder_name] = (acc[doc.folder_name] || 0) + 1;
        return acc;
      }, {});

      // Add default folders if they don't exist
      const defaultFolders = ['חוזים', 'אחריות', 'קבלות', 'מסמכים אישיים'];
      const allFolderNames = new Set([
        ...existingFolders.map(f => f.name),
        ...defaultFolders
      ]);

      return Array.from(allFolderNames).map(name => ({
        name,
        count: documentCounts[name] || 0,
      }));
    },
    enabled: !!profile?.id && !!projectData?.id,
  });

  const createFolder = useMutation({
    mutationFn: async (folderName: string) => {
      if (!profile?.id || !projectData?.id) {
        throw new Error('Missing user or project data');
      }

      // Check if folder already exists
      const existingFolders = foldersQuery.data || [];
      const existingFolder = existingFolders.find(folder => 
        folder.name.toLowerCase() === folderName.trim().toLowerCase()
      );
      
      if (existingFolder) {
        throw new Error('תיקייה עם השם הזה כבר קיימת');
      }

      // Create folder in tenant_folders table
      const { data, error } = await supabase
        .from('tenant_folders')
        .insert({
          tenant_id: profile.id,
          project_id: projectData.id,
          name: folderName,
        })
        .select()
        .single();

      if (error) {
        console.error('Database error:', error);
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-folders'] });
      toast.success('התיקיה נוצרה בהצלחה');
    },
    onError: (error: any) => {
      console.error('Create folder failed:', error);
      toast.error('שגיאה ביצירת התיקיה: ' + (error.message || 'שגיאה לא ידועה'));
    },
  });

  const updateFolder = useMutation({
    mutationFn: async ({ oldName, newName }: { oldName: string; newName: string }) => {
      if (!profile?.id || !projectData?.id) {
        throw new Error('Missing user or project data');
      }

      const { error: folderError } = await supabase
        .from('tenant_folders')
        .update({ name: newName })
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id)
        .eq('name', oldName);

      if (folderError) throw folderError;

      // Update documents in this folder
      const { error: documentsError } = await supabase
        .from('tenant_documents')
        .update({ folder_name: newName })
        .eq('tenant_id', profile.id)
        .eq('project_id', projectData.id)
        .eq('folder_name', oldName);

      if (documentsError) throw documentsError;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-folders'] });
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
    },
  });

  return {
    folders: foldersQuery.data || [],
    isLoading: foldersQuery.isLoading,
    error: foldersQuery.error,
    refetch: foldersQuery.refetch,
    createFolder: createFolder.mutate,
    isCreatingFolder: createFolder.isPending,
    updateFolder,
  };
};
