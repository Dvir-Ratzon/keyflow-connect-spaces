
import { useState } from 'react';
import { FileText, Download, Trash2, Eye, Calendar, HardDrive, MoreVertical } from 'lucide-react';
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
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

interface DocumentCardProps {
  document: TenantDocument;
  onDownload: (fileUrl: string, filename: string) => void;
  onDelete: (documentId: string) => void;
  onView: (fileUrl: string, filename: string) => void;
}

const DocumentCard = ({ document, onDownload, onDelete, onView }: DocumentCardProps) => {
  const [isHovered, setIsHovered] = useState(false);

  const getFileIcon = (fileType?: string) => {
    if (!fileType) return <FileText className="h-8 w-8 text-gray-600" />;
    
    if (fileType.includes('pdf')) return <FileText className="h-8 w-8 text-red-500" />;
    if (fileType.includes('word')) return <FileText className="h-8 w-8 text-blue-500" />;
    if (fileType.includes('excel') || fileType.includes('spreadsheet')) return <FileText className="h-8 w-8 text-green-500" />;
    if (fileType.includes('image')) return <FileText className="h-8 w-8 text-purple-500" />;
    
    return <FileText className="h-8 w-8 text-gray-600" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'לא ידוע';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + ' KB';
    return Math.round(bytes / (1024 * 1024)) + ' MB';
  };

  const getFileExtension = (fileType?: string) => {
    if (!fileType) return 'FILE';
    return fileType.split('/')[1]?.toUpperCase() || 'FILE';
  };

  const handleView = () => {
    try {
      // Create a temporary link to download and view the file
      const link = window.document.createElement('a');
      link.href = document.file_url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.download = document.original_filename || document.title;
      
      // Append to body, click, and remove
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
    } catch (error) {
      console.error('Error viewing file:', error);
      // Fallback to direct URL opening
      window.open(document.file_url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleDelete = () => {
    if (window.confirm('האם אתה בטוח שברצונך למחוק את המסמך?')) {
      onDelete(document.id);
    }
  };

  return (
    <Card 
      className="group relative hover:shadow-lg transition-all duration-200 hover:scale-[1.02] bg-white border border-gray-200 min-w-0"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-4">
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

          {/* Actions Menu */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 opacity-100 transition-all duration-200 min-w-[32px] min-h-[32px] p-2 bg-white/90 hover:bg-white shadow-md border border-gray-200 text-gray-700 hover:text-gray-900 z-20 sm:opacity-0 sm:group-hover:opacity-100 sm:min-w-[28px] sm:min-h-[28px] sm:p-1 sm:bg-white/70 sm:shadow-sm sm:static"
              >
                <MoreVertical className="h-4 w-4 sm:h-3 sm:w-3" />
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
                onClick={() => onDownload(document.file_url, document.original_filename || document.title)}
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
        {document.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2" title={document.description}>
            {document.description}
          </p>
        )}

        {/* Footer with metadata */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <HardDrive className="h-3 w-3" />
            <span>{formatFileSize(document.file_size)}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            <span>
              {formatDistanceToNow(new Date(document.created_at), {
                addSuffix: true,
                locale: he,
              })}
            </span>
          </div>
        </div>

        {/* Quick actions overlay */}
        <div className={`absolute inset-x-4 bottom-4 flex gap-1 transition-all duration-200 sm:${isHovered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'} opacity-100 translate-y-0`}>
          <Button
            size="sm"
            variant="outline"
            onClick={handleView}
            className="flex-1 h-8 text-xs bg-white/90 backdrop-blur-sm hover:bg-blue-50 min-w-[60px]"
          >
            <Eye className="h-3 w-3 mr-1" />
            צפה
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onDownload(document.file_url, document.original_filename || document.title)}
            className="flex-1 h-8 text-xs bg-white/90 backdrop-blur-sm hover:bg-blue-50 min-w-[60px]"
          >
            <Download className="h-3 w-3 mr-1" />
            הורד
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleDelete}
            className="flex-1 h-8 text-xs bg-white/90 backdrop-blur-sm hover:bg-red-50 hover:text-red-600 min-w-[60px]"
          >
            <Trash2 className="h-3 w-3 mr-1" />
            מחק
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default DocumentCard;
