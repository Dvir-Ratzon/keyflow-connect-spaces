import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { FileText, Upload, Download, Trash2, Calendar } from 'lucide-react';
import { toast } from 'sonner';
import { Spinner } from '@/components/ui/spinner';
import { formatDateTime } from '@/lib/serviceRequestUtils';
import { DocumentUploadModal } from './DocumentUploadModal';

const TenantDocumentsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showUploadModal, setShowUploadModal] = useState(false);

  // Get documents
  const { data: documents = [], isLoading } = useQuery({
    queryKey: ['tenant-documents', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('tenant_documents')
        .select('*')
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  // Delete document mutation
  const deleteMutation = useMutation({
    mutationFn: async (documentId: string) => {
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
    onError: () => {
      toast.error('שגיאה במחיקת המסמך');
    },
  });

  const handleDownload = async (document: any) => {
    try {
      const { data, error } = await supabase.storage
        .from('tenant-documents')
        .download(document.file_path);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const a = document.createElement('a');
      a.href = url;
      a.download = document.title;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      toast.error('שגיאה בהורדת המסמך');
    }
  };

  if (isLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 gap-2">
          <h1 className="text-3xl font-bold text-center sm:text-right w-full sm:w-auto">מסמכים</h1>
          <Button onClick={() => setShowUploadModal(true)} className="mx-auto sm:mx-0">
            <Upload className="h-4 w-4 ml-2" />
            העלה מסמך
          </Button>
        </div>
        <p className="text-gray-600 text-center sm:text-right">נהל את המסמכים האישיים שלך</p>
      </div>

      {/* Documents List */}
      <div className="space-y-4 overflow-x-auto">
        {documents.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">אין מסמכים עדיין</h3>
              <p className="text-gray-600 mb-6">העלה את המסמך הראשון שלך</p>
              <Button onClick={() => setShowUploadModal(true)}>
                <Upload className="h-4 w-4 ml-2" />
                העלה מסמך
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {documents.map((document) => (
              <Card key={document.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="text-right">
                      <CardTitle className="text-lg truncate">{document.title}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">{document.file_type}</p>
                    </div>
                    <FileText className="h-8 w-8 text-blue-500 flex-shrink-0" />
                  </div>
                </CardHeader>
                <CardContent>
                  {document.description && (
                    <p className="text-sm text-gray-700 mb-3">{document.description}</p>
                  )}
                  
                  <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                    <Calendar className="h-3 w-3" />
                    <span>{formatDateTime(document.created_at)}</span>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDownload(document)}
                      className="flex-1"
                    >
                      <Download className="h-3 w-3 ml-1" />
                      הורד
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => deleteMutation.mutate(document.id)}
                      disabled={deleteMutation.isPending}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <DocumentUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        onUploadComplete={() => {
          queryClient.invalidateQueries({ queryKey: ['tenant-documents'] });
          setShowUploadModal(false);
        }}
      />
    </div>
  );
};

export default TenantDocumentsPage;
