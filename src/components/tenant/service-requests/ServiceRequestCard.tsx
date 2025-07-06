
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Clock, Paperclip, Image, FileText, Download, MessageSquare, User } from 'lucide-react';
import { getStatusInfo, formatDateTime, getCategoryName } from '@/lib/serviceRequestUtils';
import { useServiceRequestResponses } from '@/hooks/useServiceRequestResponses';

interface ServiceRequestFile {
  id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
}

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  created_at: string;
  updated_at: string;
  project?: {
    name: string;
  };
  service_request_files?: ServiceRequestFile[];
}

interface ServiceRequestCardProps {
  request: ServiceRequest;
  onOpenResponses: (requestId: string) => void;
}

const ServiceRequestCard = ({ request, onOpenResponses }: ServiceRequestCardProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const statusInfo = getStatusInfo(request.status);

  // Fetch responses to show count and latest response
  const { data: responses = [] } = useServiceRequestResponses(request.id);
  const visibleResponses = responses.filter(r => r.is_tenant_visible);
  const latestContractorResponse = visibleResponses
    .filter(r => r.profiles?.role === 'contractor')
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  const getFileIcon = (fileType: string | null, fileName: string) => {
    if (!fileType) {
      // Determine by extension
      const ext = fileName.split('.').pop()?.toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '')) {
        return <Image className="h-4 w-4 text-blue-600" />;
      }
      return <FileText className="h-4 w-4 text-gray-600" />;
    }
    
    if (fileType.startsWith('image/')) {
      return <Image className="h-4 w-4 text-blue-600" />;
    }
    return <FileText className="h-4 w-4 text-gray-600" />;
  };

  const isImage = (fileType: string | null, fileName: string) => {
    if (!fileType) {
      const ext = fileName.split('.').pop()?.toLowerCase();
      return ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext || '');
    }
    return fileType.startsWith('image/');
  };

  const handleFileClick = (file: ServiceRequestFile) => {
    if (isImage(file.file_type, file.file_name)) {
      setSelectedImage(file.file_url);
    } else {
      // Download or open file
      window.open(file.file_url, '_blank');
    }
  };

  const formatFileSize = (bytes: number | null) => {
    if (!bytes) return '';
    const kb = bytes / 1024;
    if (kb < 1024) return `${kb.toFixed(1)} KB`;
    const mb = kb / 1024;
    return `${mb.toFixed(1)} MB`;
  };

  return (
    <>
      <Card className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <CardContent className="p-6">
          <div className="flex justify-between items-start mb-4">
            <div className="text-right">
              <h3 className="text-xl font-semibold mb-1">{request.title}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>{request.project?.name}</span>
                <Badge variant="outline" className="text-xs">
                  {getCategoryName(request.category)}
                </Badge>
              </div>
            </div>
            <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
          </div>

          <p className="text-gray-700 mb-4 line-clamp-2">{request.description}</p>

          {/* Latest contractor response */}
          {latestContractorResponse && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">תגובה אחרונה מהקבלן:</span>
              </div>
              <p className="text-sm text-blue-700 line-clamp-2 mb-2">
                {latestContractorResponse.message}
              </p>
              <div className="text-xs text-blue-600">
                {formatDateTime(latestContractorResponse.created_at)}
              </div>
            </div>
          )}

          {/* Responses section */}
          {visibleResponses.length > 0 && (
            <div className="mb-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => onOpenResponses(request.id)}
                className="w-full text-blue-600 border-blue-200 hover:bg-blue-50"
              >
                <MessageSquare className="h-4 w-4 ml-2" />
                {visibleResponses.length === 1 
                  ? 'תגובה אחת - לחץ לצפייה והגבה'
                  : `${visibleResponses.length} תגובות - לחץ לצפייה והגבה`}
              </Button>
            </div>
          )}

          {/* Files section */}
          {request.service_request_files && request.service_request_files.length > 0 && (
            <div className="mb-4">
              <div className="flex items-center gap-2 mb-2">
                <Paperclip className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">קבצים מצורפים:</span>
              </div>
              <div className="space-y-2">
                {request.service_request_files.map((file) => (
                  <div
                    key={file.id}
                    className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => handleFileClick(file)}
                  >
                    {getFileIcon(file.file_type, file.file_name)}
                    <span className="text-sm text-gray-700 flex-1 truncate">{file.file_name}</span>
                    {file.file_size && (
                      <span className="text-xs text-gray-500">{formatFileSize(file.file_size)}</span>
                    )}
                    <Download className="h-3 w-3 text-gray-400" />
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-center gap-4 text-sm text-gray-500">
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>נוצר: {formatDateTime(request.created_at)}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Image preview modal */}
      <Dialog open={!!selectedImage} onOpenChange={() => setSelectedImage(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh]">
          <DialogHeader>
            <DialogTitle>תצוגת תמונה</DialogTitle>
          </DialogHeader>
          {selectedImage && (
            <div className="flex justify-center">
              <img
                src={selectedImage}
                alt="תמונה מצורפת"
                className="max-w-full max-h-[70vh] object-contain rounded-lg"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ServiceRequestCard;
