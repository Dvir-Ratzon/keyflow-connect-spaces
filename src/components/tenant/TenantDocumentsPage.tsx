import { useState } from 'react';
import { ArrowRight, FolderPlus, FileText, Download, Trash2, Upload, Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useTenantDocuments, useTenantFolders } from '@/hooks/useTenantDocuments';
import { CreateFolderDialog } from './documents/CreateFolderDialog';
import { UploadDocumentDialog } from './documents/UploadDocumentDialog';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

const TenantDocumentsPage = () => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);

  const { folders } = useTenantFolders();
  const { documents, isLoading, deleteDocument, downloadDocument } = useTenantDocuments(selectedFolder || undefined);

  const handleDeleteDocument = (documentId: string) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את המסמך?')) {
      deleteDocument(documentId);
    }
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'לא ידוע';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  };

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="h-4 w-4" />;
    
    if (fileType.includes('pdf')) return <FileText className="h-4 w-4 text-red-600" />;
    if (fileType.includes('word')) return <FileText className="h-4 w-4 text-blue-600" />;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <FileText className="h-4 w-4 text-green-600" />;
    if (fileType.includes('image')) return <FileText className="h-4 w-4 text-purple-600" />;
    
    return <FileText className="h-4 w-4" />;
  };

  if (selectedFolder) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="max-w-7xl mx-auto">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-6">
            <button
              onClick={() => setSelectedFolder(null)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors"
            >
              <ArrowRight className="h-4 w-4" />
              <span>המסמכים שלי</span>
            </button>
            <span className="text-gray-400">/</span>
            <span className="font-medium text-gray-900">{selectedFolder}</span>
          </div>

          {/* Folder Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Folder className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{selectedFolder}</h1>
                <p className="text-gray-600">
                  {documents.length} מסמכים
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowUploadDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white"
            >
              <Upload className="h-4 w-4 mr-2" />
              העלה מסמך לתיקייה זו
            </Button>
          </div>

          {/* Documents Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-12">
                  <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">התיקייה ריקה</h3>
                  <p className="text-gray-600 mb-4">טרם הועלו מסמכים לתיקייה זו</p>
                  <Button onClick={() => setShowUploadDialog(true)} variant="outline">
                    <Upload className="h-4 w-4 mr-2" />
                    העלה מסמך ראשון
                  </Button>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">שם הקובץ</TableHead>
                      <TableHead className="text-right">סוג</TableHead>
                      <TableHead className="text-right">גודל</TableHead>
                      <TableHead className="text-right">תאריך העלאה</TableHead>
                      <TableHead className="text-right">פעולות</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {documents.map((document) => (
                      <TableRow key={document.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {getFileIcon(document.file_type)}
                            <div>
                              <div className="font-medium text-gray-900">{document.title}</div>
                              {document.description && (
                                <div className="text-sm text-gray-600">{document.description}</div>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className="text-xs">
                            {document.file_type?.split('/')[1]?.toUpperCase() || 'קובץ'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {formatFileSize(document.file_size)}
                        </TableCell>
                        <TableCell className="text-gray-600">
                          {formatDistanceToNow(new Date(document.created_at), {
                            addSuffix: true,
                            locale: he,
                          })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => downloadDocument(document.file_url, document.original_filename || document.title)}
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteDocument(document.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>

        <UploadDocumentDialog
          open={showUploadDialog}
          onOpenChange={setShowUploadDialog}
          folderName={selectedFolder}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">המסמכים שלי</h1>
            <p className="text-gray-600">נהל את המסמכים שלך בצורה מסודרת ונוחה</p>
          </div>
          <Button
            onClick={() => setShowCreateFolder(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            <FolderPlus className="h-4 w-4 mr-2" />
            צור תיקיה חדשה
          </Button>
        </div>

        {/* Folders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {folders.map((folder) => (
            <Card
              key={folder.name}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105"
              onClick={() => setSelectedFolder(folder.name)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Folder className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg font-medium text-gray-900 text-right">
                      {folder.name}
                    </CardTitle>
                    {folder.isDefault && (
                      <Badge variant="secondary" className="text-xs mt-1">
                        תיקיה ברירת מחדל
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">
                    {folder.count} מסמכים
                  </span>
                  <ArrowRight className="h-4 w-4 text-gray-400" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {folders.length === 0 && (
          <div className="text-center py-12">
            <Folder className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-medium text-gray-900 mb-2">אין תיקיות עדיין</h3>
            <p className="text-gray-600 mb-6">צור את התיקייה הראשונה שלך להתחלת ארגון המסמכים</p>
            <Button onClick={() => setShowCreateFolder(true)}>
              <FolderPlus className="h-4 w-4 mr-2" />
              צור תיקיה ראשונה
            </Button>
          </div>
        )}
      </div>

      <CreateFolderDialog
        open={showCreateFolder}
        onOpenChange={setShowCreateFolder}
      />
    </div>
  );
};

export default TenantDocumentsPage;