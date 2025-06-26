
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useTenantDocuments } from '@/hooks/useTenantDocuments';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { DocumentUploadModal } from '@/components/tenant/DocumentUploadModal';
import { DocumentsList } from '@/components/tenant/DocumentsList';
import {
  FileText,
  Upload,
  Search,
  Download,
  Plus
} from 'lucide-react';

const TenantDocumentsPage: React.FC = () => {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  
  const { documents, isLoading, error } = useTenantDocuments();

  const filteredDocuments = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (doc.description && doc.description.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] p-4 sm:p-6" dir="rtl">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">המסמכים שלי</h1>
            <p className="text-gray-600 mt-2">נהל את המסמכים האישיים שלך</p>
          </div>
          <Card className="text-center py-12">
            <div className="p-6">
              <p className="text-red-600">שגיאה בטעינת המסמכים</p>
              <p className="text-gray-500 mt-2">אנא נסה שוב מאוחר יותר</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] p-4 sm:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="p-4 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-right flex items-center gap-2 sm:gap-3">
              <FileText className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600" />
              המסמכים שלי
            </h2>
            <p className="text-gray-600 mt-2">נהל את המסמכים האישיים שלך</p>
          </div>

          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
              <Input
                placeholder="חפש מסמך..."
                className="w-full h-10 sm:h-11 pr-10 text-right border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl text-sm bg-white"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>

            <Button
              onClick={() => setIsUploadModalOpen(true)}
              className="w-full md:w-auto h-10 sm:h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transition-all duration-300"
            >
              <Plus className="w-4 h-4" />
              העלה מסמך חדש
            </Button>
          </div>

          <DocumentsList 
            documents={filteredDocuments}
            showTenant={false}
          />
        </div>
      </div>

      <DocumentUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
      />
    </div>
  );
};

export default TenantDocumentsPage;
