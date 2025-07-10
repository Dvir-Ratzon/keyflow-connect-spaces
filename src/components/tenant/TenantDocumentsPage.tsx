
import { useState } from 'react';
import { FolderPlus, Files, Search, Filter, Grid3X3, List, Folder } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useTenantDocuments, useTenantFolders } from '@/hooks/useTenantDocuments';
import { CreateFolderDialog } from './documents/CreateFolderDialog';
import { DeleteFolderDialog } from './documents/DeleteFolderDialog';
import FolderActionsMenu from './documents/FolderActionsMenu';
import EditFolderDialog from './documents/EditFolderDialog';
import FolderHeader from './documents/FolderHeader';
import DocumentCard from './documents/DocumentCard';
import { EnhancedUploadDialog } from './documents/EnhancedUploadDialog';

const TenantDocumentsPage = () => {
  const [selectedFolder, setSelectedFolder] = useState<string | null>(null);
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<string>('');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [folderToEdit, setFolderToEdit] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const { folders } = useTenantFolders();
  const { documents, isLoading, deleteDocument, downloadDocument, deleteFolder, isDeletingFolder } = useTenantDocuments(selectedFolder || undefined);

  const handleDeleteDocument = (documentId: string) => {
    deleteDocument(documentId);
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

  // Filter documents based on search query
  const filteredDocuments = documents.filter(doc => 
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Folder content view
  if (selectedFolder) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6" dir="rtl">
        <div className="max-w-7xl mx-auto">
          <FolderHeader
            folderName={selectedFolder}
            documentCount={documents.length}
            onBack={() => setSelectedFolder(null)}
            onUpload={() => setShowUploadDialog(true)}
          />

          {/* Search and Filters */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="חפש מסמכים..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10 bg-white"
                dir="rtl"
              />
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
                className="bg-white"
              >
                <Grid3X3 className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                className="bg-white"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Documents Grid/List */}
          <div className="min-h-[400px]">
            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-gray-600">טוען מסמכים...</p>
                </div>
              </div>
            ) : filteredDocuments.length === 0 ? (
              <div className="text-center py-20">
                <div className="max-w-md mx-auto">
                  <div className="p-6 bg-blue-50 rounded-full w-24 h-24 mx-auto mb-6 flex items-center justify-center">
                    <Files className="h-12 w-12 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-3">
                    {searchQuery ? 'לא נמצאו מסמכים' : 'התיקייה ריקה'}
                  </h3>
                  <p className="text-gray-600 mb-6">
                    {searchQuery 
                      ? 'נסה לחפש במילים אחרות או נקה את החיפוש'
                      : 'טרם הועלו מסמכים לתיקיה זו. התחל בהעלאת המסמך הראשון שלך'
                    }
                  </p>
                  <Button 
                    onClick={() => setShowUploadDialog(true)} 
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Files className="h-4 w-4 mr-2" />
                    העלה מסמך ראשון
                  </Button>
                </div>
              </div>
            ) : (
              <div className={`grid gap-4 ${
                viewMode === 'grid' 
                  ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' 
                  : 'grid-cols-1'
              }`}>
                {filteredDocuments.map((document) => (
                  <DocumentCard
                    key={document.id}
                    document={document}
                    onDownload={downloadDocument}
                    onDelete={handleDeleteDocument}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <EnhancedUploadDialog
          open={showUploadDialog}
          onOpenChange={setShowUploadDialog}
          folderName={selectedFolder}
        />
      </div>
    );
  }

  // Main folders view
  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto">
        {/* Enhanced Header */}
        <div className="bg-gradient-to-l from-blue-50 via-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 mb-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="text-center lg:text-right">
              <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2 flex items-center gap-3 justify-center lg:justify-end">
                <Files className="h-10 w-10 text-blue-600" />
                המסמכים שלי
              </h1>
              <p className="text-gray-600 text-lg">נהל את המסמכים שלך בצורה מסודרת ונוחה</p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 lg:w-auto">
              <Button 
                onClick={() => setShowCreateFolder(true)} 
                className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200"
                size="lg"
              >
                <FolderPlus className="h-5 w-5 ml-2" />
                צור תיקיה חדשה
              </Button>
            </div>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-100 rounded-lg">
                <Folder className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{folders.length}</p>
                <p className="text-sm text-gray-600">תיקיות</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-green-100 rounded-lg">
                <Files className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">
                  {folders.reduce((sum, folder) => sum + folder.count, 0)}
                </p>
                <p className="text-sm text-gray-600">מסמכים</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-white border border-gray-200">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-purple-100 rounded-lg">
                <Filter className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">מסודר</p>
                <p className="text-sm text-gray-600">סטטוס</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Folders Grid */}
        {folders.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {folders.map((folder) => (
              <Card
                key={folder.name}
                className="group relative hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white border border-gray-200 cursor-pointer"
              >
                <FolderActionsMenu
                  onEdit={() => handleEditFolder(folder.name)}
                  onDelete={() => handleDeleteFolder(folder.name)}
                />
                
                <div onClick={() => setSelectedFolder(folder.name)} className="p-6">
                  <div className="text-center space-y-4">
                    <div className="mx-auto w-16 h-16 bg-blue-100 rounded-2xl flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                      <Folder className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 text-lg mb-2 truncate" title={folder.name}>
                        {folder.name}
                      </h3>
                      <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                        <Files className="h-4 w-4" />
                        <span>{folder.count} מסמכים</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <div className="max-w-md mx-auto">
              <div className="p-8 bg-blue-50 rounded-full w-32 h-32 mx-auto mb-8 flex items-center justify-center">
                <Folder className="h-16 w-16 text-blue-600" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-4">אין תיקיות עדיין</h3>
              <p className="text-gray-600 mb-8 text-lg">
                צור את התיקייה הראשונה שלך והתחל לארגן את המסמכים באופן מסודר ונוח
              </p>
              <Button 
                onClick={() => setShowCreateFolder(true)} 
                size="lg"
                className="bg-blue-600 hover:bg-blue-700"
              >
                <FolderPlus className="h-5 w-5 mr-2" />
                צור תיקיה ראשונה
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Dialogs */}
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
