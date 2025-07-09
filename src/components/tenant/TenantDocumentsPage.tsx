import { useState } from 'react';
import { ArrowRight, FolderPlus, FileText, Download, Trash2, Upload, Folder, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useTenantDocuments, useTenantFolders } from '@/hooks/useTenantDocuments';
import { CreateFolderDialog } from './documents/CreateFolderDialog';
import { UploadDocumentDialog } from './documents/UploadDocumentDialog';
import { DeleteFolderDialog } from './documents/DeleteFolderDialog';
import FolderActionsMenu from './documents/FolderActionsMenu';
import EditFolderDialog from './documents/EditFolderDialog';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

const TenantDocumentsPage = () => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<string>('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<string>('');

  const { folders } = useTenantFolders();
  const { documents, isLoading, deleteDocument, downloadDocument, deleteFolder, isDeletingFolder } = useTenantDocuments(selectedFolder || undefined);

  const handleDeleteDocument = (documentId: string) => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את המסמך?')) {
      deleteDocument(documentId);
    }
  };

  const handleDeleteFolder = (folderName: string) => {
    setFolderToDelete(folderName);
    setDeleteDialogOpen(true);
  };

  const handleEditFolder = (folderName: string) => {
    setFolderToEdit(folderName);
    setEditDialogOpen(true);
  };

  const confirmDeleteFolder = () => {
    deleteFolder(folderToDelete, {
      onSuccess: () => {
        setDeleteDialogOpen(false);
        setFolderToDelete('');
      },
    });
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

  const currentFolder = folders.find(f => f.name === selectedFolder);

  if (selectedFolder) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6" dir="rtl">
        <div className="max-w-7xl mx-auto">
          {/* Mobile Back Button */}
          <div className="sm:hidden mb-4">
            <Button
              onClick={() => setSelectedFolder(null)}
              variant="outline"
              className="w-full justify-center"
            >
              <ArrowRight className="h-4 w-4 ml-2" />
              חזרה לתיקיות
            </Button>
          </div>

          {/* Desktop Breadcrumb */}
          <div className="hidden sm:flex items-center gap-2 mb-6">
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
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-3">
              <Folder className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-900">{selectedFolder}</h1>
                <p className="text-sm sm:text-base text-gray-600">
                  {documents.length} מסמכים
                </p>
              </div>
            </div>
            <Button
              onClick={() => setShowUploadDialog(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white w-full sm:w-auto"
              size="sm"
            >
              <Upload className="h-4 w-4 mr-2" />
              <span className="text-sm sm:text-base">העלה מסמך</span>
            </Button>
          </div>

          {/* Documents Table/Cards */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <div className="flex items-center justify-center py-12">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : documents.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <Folder className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">התיקייה ריקה</h3>
                  <p className="text-gray-600 mb-4">טרם הועלו מסמכים לתיקיה זו</p>
                  <Button onClick={() => setShowUploadDialog(true)} variant="outline" size="sm">
                    <Upload className="h-4 w-4 mr-2" />
                    העלה מסמך ראשון
                  </Button>
                </div>
              ) : (
                <div className="block sm:hidden">
                  {/* Mobile Card View */}
                  <div className="space-y-4 p-4">
                    {documents.map((document) => (
                      <Card key={document.id} className="shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex items-start gap-3 flex-1">
                              {getFileIcon(document.file_type)}
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-gray-900 truncate">{document.title}</h4>
                                {document.description && (
                                  <p className="text-sm text-gray-600 mt-1">{document.description}</p>
                                )}
                                <div className="flex items-center gap-2 mt-2">
                                  <Badge variant="secondary" className="text-xs">
                                    {document.file_type?.split('/')[1]?.toUpperCase() || 'קובץ'}
                                  </Badge>
                                  <span className="text-xs text-gray-500">
                                    {formatFileSize(document.file_size)}
                                  </span>
                                </div>
                                <p className="text-xs text-gray-500 mt-1">
                                  {formatDistanceToNow(new Date(document.created_at), {
                                    addSuffix: true,
                                    locale: he,
                                  })}
                                </p>
                              </div>
                            </div>
                            <div className="flex flex-col gap-2">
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
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
              
              {/* Desktop Table View */}
              {documents.length > 0 && (
                <div className="hidden sm:block">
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
                </div>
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
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 mb-6" dir="rtl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="w-full lg:w-auto">
              <h1 className="text-3xl font-bold text-gray-900 mb-2 flex flex-row-reverse items-center gap-3 text-center lg:text-right justify-center lg:justify-end">
                <Files className="h-8 w-8 text-blue-600" />
                המסמכים שלי
              </h1>
              <p className="text-gray-600 text-center lg:text-right">נהל את המסמכים שלך בצורה מסודרת ונוחה</p>
            </div>
            <Button 
              onClick={() => setShowCreateFolder(true)} 
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 mx-auto lg:mx-0"
            >
              <FolderPlus className="h-4 w-4 ml-2" />
              צור תיקיה חדשה
            </Button>
          </div>
        </div>

        {/* Folders Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6">
          {folders.map((folder) => (
            <Card
              key={folder.name}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 relative group"
            >
              {/* Actions menu - always visible on mobile, hover on desktop */}
              <FolderActionsMenu
                onEdit={() => handleEditFolder(folder.name)}
                onDelete={() => handleDeleteFolder(folder.name)}
              />
              
              <div onClick={() => setSelectedFolder(folder.name)}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Folder className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-base sm:text-lg font-medium text-gray-900 text-right truncate">
                        {folder.name}
                      </CardTitle>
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
              </div>
            </Card>
          ))}
        </div>

        {/* Empty State */}
        {folders.length === 0 && (
          <div className="text-center py-12">
            <Folder className="h-12 w-12 sm:h-16 sm:w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg sm:text-xl font-medium text-gray-900 mb-2">אין תיקיות עדיין</h3>
            <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">צור את התיקייה הראשונה שלך להתחלת ארגון המסמכים</p>
            <Button onClick={() => setShowCreateFolder(true)} size="sm">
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

      <DeleteFolderDialog
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        folderName={folderToDelete}
        onConfirm={confirmDeleteFolder}
        isDeleting={isDeletingFolder}
      />

      <EditFolderDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        folderName={folderToEdit}
      />
    </div>
  );
};

export default TenantDocumentsPage;