
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export interface TenantDocument {
  id: string;
  tenant_id: string;
  project_id: string;
  title: string;
  description?: string;
  file_url: string;
  file_type?: string;
  file_size?: number;
  created_at: string;
  updated_at: string;
  tenant?: {
    full_name: string;
    email: string;
  };
  project?: {
    name: string;
    address: string;
  };
}

export interface DocumentUpload {
  title: string;
  description?: string;
  file: File;
  project_id: string;
}

export const useTenantDocuments = (projectId?: string) => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();

  const { data: documents = [], isLoading, error } = useQuery({
    queryKey: ['tenant-documents', profile?.id, projectId],
    queryFn: async (): Promise<TenantDocument[]> => {
      if (!profile?.id) return [];

      let query = supabase
        .from('tenant_documents')
        .select(`
          *,
          tenant:profiles!tenant_documents_tenant_id_fkey(
            full_name,
            email
          ),
          project:projects!tenant_documents_project_id_fkey(
            name,
            address
          )
        `)
        .order('created_at', { ascending: false });

      // If user is tenant, only show their documents
      if (profile.role === 'tenant') {
        query = query.eq('tenant_id', profile.id);
      }

      // If project filter is applied
      if (projectId) {
        query = query.eq('project_id', projectId);
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching documents:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!profile?.id,
  });

  const uploadDocument = useMutation({
    mutationFn: async ({ title, description, file, project_id }: DocumentUpload) => {
      if (!profile?.id) throw new Error('User not authenticated');

      // Create unique file path
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}/${Date.now()}.${fileExt}`;

      // Upload file to storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('tenant-documents')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('tenant-documents')
        .getPublicUrl(fileName);

      // Insert document record
      const { data, error } = await supabase
        .from('tenant_documents')
        .insert({
          tenant_id: profile.id,
          project_id,
          title,
          description,
          file_url: urlData.publicUrl,
          file_type: file.type,
          file_size: file.size,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      toast.success('המסמך הועלה בהצלחה');
    },
    onError: (error) => {
      console.error('Error uploading document:', error);
      toast.error('שגיאה בהעלאת המסמך');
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
      const filePath = document.file_url.split('/').pop();
      if (filePath) {
        // Delete from storage
        await supabase.storage
          .from('tenant-documents')
          .remove([`${profile?.id}/${filePath}`]);
      }

      // Delete document record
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
    onError: (error) => {
      console.error('Error deleting document:', error);
      toast.error('שגיאה במחיקת המסמך');
    },
  });

  const updateDocument = useMutation({
    mutationFn: async ({ id, title, description }: { id: string; title: string; description?: string }) => {
      const { data, error } = await supabase
        .from('tenant_documents')
        .update({ title, description })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
      toast.success('המסמך עודכן בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating document:', error);
      toast.error('שגיאה בעדכון המסמך');
    },
  });

  return {
    documents,
    isLoading,
    error,
    uploadDocument,
    deleteDocument,
    updateDocument,
  };
};
