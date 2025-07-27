
import { useState } from 'react';
import { FileText, Download, Trash2, Eye, Edit, MoreVertical } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TenantDocument } from '@/hooks/useTenantDocuments';
import EditDocumentDialog from './EditDocumentDialog';

interface DocumentCardProps {
  document: TenantDocument;
  onDownload: (document: TenantDocument) => void;
  onDelete: (documentId: string) => void;
  onView: (document: TenantDocument) => void;
}

const DocumentCard = ({ document, onDownload, onDelete, onView }: DocumentCardProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="h-8 w-8 text-gray-600" />;
    
    if (fileType.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    if (fileType.includes('word')) return <FileText className="h-8 w-8 text-blue-500" />;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <FileText className="h-8 w-8 text-green-500" />;
    if (fileType.includes('image')) return <FileText className="h-8 w-8 text-purple-500" />;
    
    return <FileText className="h-8 w-8 text-gray-600" />;
  };



  const getFileExtension = (fileType?: string) => {
    if (!fileType) return 'FILE';
    return fileType.split('/')[1]?.toUpperCase() || 'FILE';
  };

  const handleView = () => {
    try {
      // Use the signed URL if available, otherwise fallback to file_url
      const viewUrl = document.signedUrl || document.file_url;
      
      if (!viewUrl) {
        console.error('No URL available for viewing');
        return;
      }

      // Open in new tab for viewing
      window.open(viewUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error viewing file:', error);
    }
  };

  const handleDelete = () => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את המסמך?')) {
      onDelete(document.id);
    }
  };

  return (
    <>
      <Card 
        className="group relative hover:shadow-lg transition-all duration-200 hover:scale-[1.02] bg-white border border-gray-200 min-w-0 min-h-[200px] sm:min-h-[180px] flex flex-col"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <CardContent className="p-4 flex flex-col h-full">
          {/* Header with icon and actions */}
          <div className="flex items-start justify-between mb-3 min-w-0">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <div className="p-3 bg-gray-50 rounded-lg group-hover:bg-blue-50 transition-colors">
                {getFileIcon(document.file_type)}
              </div>
              <div className="flex-1 min-w-0">
                <h3 
                  className="font-semibold text-gray-900 text-sm leading-tight break-words hyphens-auto" 
                  title={document.title}
                  style={{ wordBreak: 'break-word', hyphens: 'auto' }}
                >
                  {document.title}
                </h3>
                <Badge variant="secondary" className="text-xs mt-1">
                  {getFileExtension(document.file_type)}
                </Badge>
              </div>
            </div>

            {/* Actions Menu - Only on desktop hover */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="hidden sm:block opacity-0 group-hover:opacity-100 transition-all duration-200 min-w-[28px] min-h-[28px] p-1 bg-white/70 hover:bg-white shadow-sm text-gray-700 hover:text-gray-900 z-20"
                >
                  <MoreVertical className="h-3 w-3" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-white z-30">
                <DropdownMenuItem 
                  onClick={handleView}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Eye className="h-4 w-4" />
                  צפה בקובץ
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => setIsEditDialogOpen(true)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Edit className="h-4 w-4" />
                  ערוך מסמך
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={() => onDownload(document)}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  הורד קובץ
                </DropdownMenuItem>
                <DropdownMenuItem 
                  onClick={handleDelete}
                  className="flex items-center gap-2 cursor-pointer text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  מחק מסמך
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Description */}
          <div className="flex-1 mb-4">
            {document.description && (
              <p className="text-sm text-gray-600 line-clamp-2" title={document.description}>
                {document.description}
              </p>
            )}
          </div>

          {/* Fixed bottom actions - always visible on mobile, hover on desktop */}
          <div className="flex gap-1 mt-auto">
            <Button
              size="sm"
              variant="outline"
              onClick={handleView}
              className="flex-1 h-9 text-xs bg-white/90 backdrop-blur-sm hover:bg-blue-50 min-w-[60px]"
            >
              <Eye className="h-3 w-3 mr-1" />
              צפה
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setIsEditDialogOpen(true)}
              className="flex-1 h-9 text-xs bg-white/90 backdrop-blur-sm hover:bg-green-50 hover:text-green-600 min-w-[60px]"
            >
              <Edit className="h-3 w-3 mr-1" />
              ערוך
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDownload(document)}
              className="flex-1 h-9 text-xs bg-white/90 backdrop-blur-sm hover:bg-blue-50 min-w-[60px]"
            >
              <Download className="h-3 w-3 mr-1" />
              הורד
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={handleDelete}
              className="flex-1 h-9 text-xs bg-white/90 backdrop-blur-sm hover:bg-red-50 hover:text-red-600 min-w-[60px]"
            >
              <Trash2 className="h-3 w-3 mr-1" />
              מחק
            </Button>
          </div>
        </CardContent>
      </Card>
      
      <EditDocumentDialog
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        document={document}
      />
    </>
  );
};

export default DocumentCard;
