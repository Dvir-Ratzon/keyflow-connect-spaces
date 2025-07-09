import React from 'react';
import { FileText, Image, Video, Download, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatFile } from '@/hooks/useTenantChat';

interface ChatFileDisplayProps {
  files: ChatFile[];
  isUserMessage: boolean;
}

const ChatFileDisplay: React.FC<ChatFileDisplayProps> = ({ files, isUserMessage }) => {
  if (!files || files.length === 0) return null;

  const getFileIcon = (fileType: string | null) => {
    if (!fileType) return <FileText className="h-4 w-4" />;
    
    if (fileType.startsWith('image/')) return <Image className="h-4 w-4 text-blue-500" />;
    if (fileType.startsWith('video/')) return <Video className="h-4 w-4 text-purple-500" />;
    if (fileType.startsWith('audio/')) return <Music className="h-4 w-4 text-green-500" />;
    if (fileType.includes('pdf')) return <FileText className="h-4 w-4 text-red-500" />;
    
    return <FileText className="h-4 w-4 text-gray-500" />;
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  const downloadFile = (file: ChatFile) => {
    const link = document.createElement('a');
    link.href = file.file_url;
    link.download = file.file_name;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isImage = (fileType: string | null) => {
    return fileType && fileType.startsWith('image/');
  };

  return (
    <div className="mt-2 space-y-2">
      {files.map((file) => (
        <div key={file.id} className={`
          p-2 rounded border max-w-xs
          ${isUserMessage 
            ? 'bg-blue-400 border-blue-300' 
            : 'bg-white border-gray-200'
          }
        `}>
          {isImage(file.file_type) ? (
            <div className="space-y-2">
              <img 
                src={file.file_url} 
                alt={file.file_name}
                className="max-w-full h-auto rounded cursor-pointer"
                onClick={() => window.open(file.file_url, '_blank')}
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  {getFileIcon(file.file_type)}
                  <span className={`text-xs truncate ${isUserMessage ? 'text-blue-100' : 'text-gray-600'}`}>
                    {file.file_name}
                  </span>
                  {file.file_size && (
                    <span className={`text-xs ${isUserMessage ? 'text-blue-200' : 'text-gray-500'}`}>
                      ({formatFileSize(file.file_size)})
                    </span>
                  )}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => downloadFile(file)}
                  className={`p-1 h-auto ${isUserMessage ? 'text-blue-100 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
                >
                  <Download className="h-3 w-3" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                {getFileIcon(file.file_type)}
                <div className="flex-1 min-w-0">
                  <div className={`text-sm truncate ${isUserMessage ? 'text-blue-100' : 'text-gray-700'}`}>
                    {file.file_name}
                  </div>
                  {file.file_size && (
                    <div className={`text-xs ${isUserMessage ? 'text-blue-200' : 'text-gray-500'}`}>
                      {formatFileSize(file.file_size)}
                    </div>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => downloadFile(file)}
                className={`p-1 h-auto ${isUserMessage ? 'text-blue-100 hover:text-white' : 'text-gray-600 hover:text-gray-800'}`}
              >
                <Download className="h-3 w-3" />
              </Button>
            </div>
          )}
        </div>
      ))}
    </div>
  );
};

export default ChatFileDisplay;