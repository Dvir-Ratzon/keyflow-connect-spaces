import React, { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Calendar, Clock, Paperclip, Image, FileText, Download, Edit, User, Building2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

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
  tenant_id: string;
  project_id: string;
  service_request_files?: ServiceRequestFile[];
}

interface ContractorServiceRequestCardProps {
  request: ServiceRequest;
  tenantName: string;
  unitNumber: string;
  onRequestUpdate: () => void;
  onViewDetails: (requestId: string) => void;
}

const ContractorServiceRequestCard = ({ 
  request, 
  tenantName, 
  unitNumber, 
  onRequestUpdate,
  onViewDetails 
}: ContractorServiceRequestCardProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState(false);
  const [editingPriority, setEditingPriority] = useState(false);
  const [updating, setUpdating] = useState(false);

  const getStatusInfo = (status: string) => {
    const statusConfig = {
      pending: { 
        label: 'ממתין', 
        color: 'bg-amber-100 text-amber-800 border-amber-200'
      },
      in_progress: { 
        label: 'בטיפול', 
        color: 'bg-blue-100 text-blue-800 border-blue-200'
      },
      completed: { 
        label: 'הושלם', 
        color: 'bg-green-100 text-green-800 border-green-200'
      },
      cancelled: { 
        label: 'בוטל', 
        color: 'bg-gray-100 text-gray-800 border-gray-200'
      }
    };
    
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const getPriorityInfo = (priority: string) => {
    const priorityConfig = {
      low: { 
        label: 'נמוכה', 
        color: 'bg-gray-100 text-gray-800 border-gray-200'
      },
      medium: { 
        label: 'בינונית', 
        color: 'bg-yellow-100 text-yellow-800 border-yellow-200'
      },
      high: { 
        label: 'גבוהה', 
        color: 'bg-orange-100 text-orange-800 border-orange-200'
      },
      urgent: { 
        label: 'דחופה', 
        color: 'bg-red-100 text-red-800 border-red-200'
      }
    };
    
    return priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
  };

  const handleStatusUpdate = async (newStatus: string) => {
    try {
      setUpdating(true);
      
      // Prepare update object with status and other fields
      const updateData: any = {
        status: newStatus as 'pending' | 'in_progress' | 'completed' | 'cancelled',
        updated_at: new Date().toISOString(),
        completed_at: newStatus === 'completed' ? new Date().toISOString() : null
      };
      
      // If status is completed, also set priority to low
      if (newStatus === 'completed') {
        updateData.priority = 'low';
      }

      const { error } = await supabase
        .from('service_requests')
        .update(updateData)
        .eq('id', request.id);

      if (error) throw error;

      // Show appropriate success message
      if (newStatus === 'completed') {
        toast.success('הפנייה הושלמה והעדיפות עודכנה לנמוכה');
      } else {
        toast.success('הסטטוס עודכן בהצלחה');
      }
      
      setEditingStatus(false);
      onRequestUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('שגיאה בעדכון הסטטוס');
    } finally {
      setUpdating(false);
    }
  };

  const handlePriorityUpdate = async (newPriority: string) => {
    try {
      setUpdating(true);
      const { error } = await supabase
        .from('service_requests')
        .update({ 
          priority: newPriority as 'low' | 'medium' | 'high' | 'urgent',
          updated_at: new Date().toISOString()
        })
        .eq('id', request.id);

      if (error) throw error;

      toast.success('העדיפות עודכנה בהצלחה');
      setEditingPriority(false);
      onRequestUpdate();
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error('שגיאה בעדכון העדיפות');
    } finally {
      setUpdating(false);
    }
  };

  const getFileIcon = (fileType: string | null, fileName: string) => {
    if (!fileType) {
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusInfo = getStatusInfo(request.status);
  const priorityInfo = getPriorityInfo(request.priority);

  return (
    <>
      <Card className="bg-white shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="font-medium text-gray-900">{tenantName}</span>
                {unitNumber !== 'לא צוין' && (
                  <>
                    <Building2 className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-600">דירה {unitNumber}</span>
                  </>
                )}
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{request.title}</h3>
              <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded">
                {request.category}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-gray-700 line-clamp-3">{request.description}</p>

          {/* Status and Priority */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">סטטוס:</span>
              {editingStatus ? (
                <Select
                  value={request.status}
                  onValueChange={handleStatusUpdate}
                  onOpenChange={(open) => !open && setEditingStatus(false)}
                  disabled={updating}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">ממתין</SelectItem>
                    <SelectItem value="in_progress">בטיפול</SelectItem>
                    <SelectItem value="completed">הושלם</SelectItem>
                    <SelectItem value="cancelled">בוטל</SelectItem>
                  </SelectContent>
                </Select>
              ) : (
                <Badge 
                  className={`${statusInfo.color} border cursor-pointer hover:opacity-80`}
                  onClick={() => setEditingStatus(true)}
                >
                  {statusInfo.label}
                  <Edit className="h-3 w-3 mr-1" />
                </Badge>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-gray-700">עדיפות:</span>
              {editingPriority ? (
                <Select
                  value={request.priority}
                  onValueChange={handlePriorityUpdate}
                  onOpenChange={(open) => !open && setEditingPriority(false)}
                  disabled={updating}
                >
                  <SelectTrigger className="w-32 h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Only show appropriate priority options based on status */}
                    {request.status === 'completed' ? (
                      <>
                        <SelectItem value="low">נמוכה</SelectItem>
                        <SelectItem value="medium">בינונית</SelectItem>
                      </>
                    ) : (
                      <>
                        <SelectItem value="urgent">דחופה</SelectItem>
                        <SelectItem value="high">גבוהה</SelectItem>
                        <SelectItem value="medium">בינונית</SelectItem>
                        <SelectItem value="low">נמוכה</SelectItem>
                      </>
                    )}
                  </SelectContent>
                </Select>
              ) : (
                <Badge 
                  className={`${priorityInfo.color} border cursor-pointer hover:opacity-80`}
                  onClick={() => setEditingPriority(true)}
                >
                  {priorityInfo.label}
                  <Edit className="h-3 w-3 mr-1" />
                </Badge>
              )}
            </div>
          </div>

          {/* Files section */}
          {request.service_request_files && request.service_request_files.length > 0 && (
            <div>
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

          {/* Dates and Actions */}
          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                <span>נוצר: {formatDateTime(request.created_at)}</span>
              </div>
              {request.updated_at !== request.created_at && (
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>עודכן: {formatDateTime(request.updated_at)}</span>
                </div>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewDetails(request.id)}
              className="text-blue-600 hover:text-blue-700"
            >
              צפייה בפרטים
            </Button>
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

export default ContractorServiceRequestCard;
