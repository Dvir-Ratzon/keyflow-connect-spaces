import React, { useState } from 'react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Eye, Paperclip, Image, FileText, Download, Edit, User, Building2, Trash } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useDeleteServiceRequest } from '@/hooks/useDeleteServiceRequest';
import DeleteServiceRequestDialog from './DeleteServiceRequestDialog';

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
  tenant?: {
    id: string;
    full_name: string;
    email: string;
  };
}

interface ContractorServiceRequestsTableProps {
  requests: ServiceRequest[];
  getTenantName: (tenantId: string) => string;
  getUnitNumber: (tenantId: string, projectId: string) => string;
  onRequestUpdate: () => void;
  onViewDetails: (requestId: string) => void;
}

const ContractorServiceRequestsTable = ({
  requests,
  getTenantName,
  getUnitNumber,
  onRequestUpdate,
  onViewDetails
}: ContractorServiceRequestsTableProps) => {
  const [selectedFiles, setSelectedFiles] = useState<ServiceRequestFile[] | null>(null);
  const [showFilesModal, setShowFilesModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [editingStatus, setEditingStatus] = useState<string | null>(null);
  const [editingPriority, setEditingPriority] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; requestId: string; requestTitle: string }>({
    open: false,
    requestId: '',
    requestTitle: ''
  });

  const deleteServiceRequestMutation = useDeleteServiceRequest();

  const getStatusInfo = (status: string) => {
    const statusConfig = {
      pending: { label: 'ממתין', color: 'bg-amber-100 text-amber-800 border-amber-200' },
      in_progress: { label: 'בטיפול', color: 'bg-blue-100 text-blue-800 border-blue-200' },
      completed: { label: 'הושלם', color: 'bg-green-100 text-green-800 border-green-200' },
      cancelled: { label: 'בוטל', color: 'bg-gray-100 text-gray-800 border-gray-200' }
    };
    return statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
  };

  const getPriorityInfo = (priority: string) => {
    const priorityConfig = {
      low: { label: 'נמוכה', color: 'bg-gray-100 text-gray-800 border-gray-200' },
      medium: { label: 'בינונית', color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      high: { label: 'גבוהה', color: 'bg-orange-100 text-orange-800 border-orange-200' },
      urgent: { label: 'דחופה', color: 'bg-red-100 text-red-800 border-red-200' }
    };
    return priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
  };

  const handleStatusUpdate = async (requestId: string, newStatus: string) => {
    try {
      setUpdating(true);
      const { error } = await supabase
        .from('service_requests')
        .update({ 
          status: newStatus as 'pending' | 'in_progress' | 'completed' | 'cancelled',
          updated_at: new Date().toISOString(),
          completed_at: newStatus === 'completed' ? new Date().toISOString() : null
        })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('הסטטוס עודכן בהצלחה');
      setEditingStatus(null);
      onRequestUpdate();
    } catch (error) {
      console.error('Error updating status:', error);
      toast.error('שגיאה בעדכון הסטטוס');
    } finally {
      setUpdating(false);
    }
  };

  const handlePriorityUpdate = async (requestId: string, newPriority: string) => {
    try {
      setUpdating(true);
      const { error } = await supabase
        .from('service_requests')
        .update({ 
          priority: newPriority as 'low' | 'medium' | 'high' | 'urgent',
          updated_at: new Date().toISOString()
        })
        .eq('id', requestId);

      if (error) throw error;

      toast.success('העדיפות עודכנה בהצלחה');
      setEditingPriority(null);
      onRequestUpdate();
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error('שגיאה בעדכון העדיפות');
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteRequest = async () => {
    if (!deleteDialog.requestId) return;
    
    try {
      await deleteServiceRequestMutation.mutateAsync(deleteDialog.requestId);
      setDeleteDialog({ open: false, requestId: '', requestTitle: '' });
      onRequestUpdate();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  };

  const openDeleteDialog = (requestId: string, requestTitle: string) => {
    setDeleteDialog({ open: true, requestId, requestTitle });
  };

  const closeDeleteDialog = () => {
    setDeleteDialog({ open: false, requestId: '', requestTitle: '' });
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

  const handleFilesClick = (files: ServiceRequestFile[]) => {
    setSelectedFiles(files);
    setShowFilesModal(true);
  };

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
            <svg className="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div className="text-center space-y-2">
            <h3 className="text-xl font-bold text-gray-900">לא נמצאו בקשות</h3>
            <p className="text-gray-500 max-w-md">
              לא נמצאו בקשות התואמות את החיפוש או הסינון שלך. נסה לשנות את הקריטריונים או לנקות את הפילטרים.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <TooltipProvider>
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50">
                <TableHead className="text-right font-semibold">דייר</TableHead>
                <TableHead className="text-right font-semibold">כותרת</TableHead>
                <TableHead className="text-right font-semibold">תיאור</TableHead>
                <TableHead className="text-right font-semibold">קטגוריה</TableHead>
                <TableHead className="text-right font-semibold">סטטוס</TableHead>
                <TableHead className="text-right font-semibold">עדיפות</TableHead>
                <TableHead className="text-right font-semibold">קבצים</TableHead>
                <TableHead className="text-right font-semibold">נוצר</TableHead>
                <TableHead className="text-right font-semibold">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request) => {
                const statusInfo = getStatusInfo(request.status);
                const priorityInfo = getPriorityInfo(request.priority);
                let tenantName = 'דייר לא ידוע';
                if (request.tenant && request.tenant.full_name && request.tenant.full_name.trim()) {
                  tenantName = request.tenant.full_name.trim();
                } else if (request.tenant && request.tenant.email && request.tenant.email.trim()) {
                  tenantName = request.tenant.email.split('@')[0];
                } else {
                  tenantName = getTenantName(request.tenant_id);
                }
                const unitNumber = getUnitNumber(request.tenant_id, request.project_id);
                const files = request.service_request_files || [];

                console.log('Rendering request:', request.id, 'Tenant ID:', request.tenant_id, 'Tenant name:', tenantName);

                return (
                  <TableRow key={request.id} className="hover:bg-gray-50">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-gray-500" />
                        <div>
                          <div className="font-medium">{tenantName}</div>
                          {unitNumber !== 'לא צוין' && (
                            <div className="text-sm text-gray-500 flex items-center gap-1">
                              <Building2 className="h-3 w-3" />
                              דירה {unitNumber}
                            </div>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="font-medium max-w-48 truncate">
                        {request.title}
                      </div>
                    </TableCell>

                    <TableCell>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <div className="max-w-64 truncate text-gray-600 cursor-pointer">
                            {request.description}
                          </div>
                        </TooltipTrigger>
                        <TooltipContent side="top" className="max-w-md">
                          <p>{request.description}</p>
                        </TooltipContent>
                      </Tooltip>
                    </TableCell>

                    <TableCell>
                      <span className="text-sm bg-gray-100 px-2 py-1 rounded">
                        {request.category}
                      </span>
                    </TableCell>

                    <TableCell>
                      {editingStatus === request.id ? (
                        <Select
                          value={request.status}
                          onValueChange={(value) => handleStatusUpdate(request.id, value)}
                          onOpenChange={(open) => !open && setEditingStatus(null)}
                          disabled={updating}
                        >
                          <SelectTrigger className="w-32 h-8">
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
                        <div className="flex items-center gap-1">
                          <Badge 
                            className={`${statusInfo.color} border cursor-pointer hover:opacity-80`}
                          >
                            {statusInfo.label}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => setEditingStatus(request.id)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      {editingPriority === request.id ? (
                        <Select
                          value={request.priority}
                          onValueChange={(value) => handlePriorityUpdate(request.id, value)}
                          onOpenChange={(open) => !open && setEditingPriority(null)}
                          disabled={updating}
                        >
                          <SelectTrigger className="w-32 h-8">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="urgent">דחופה</SelectItem>
                            <SelectItem value="high">גבוהה</SelectItem>
                            <SelectItem value="medium">בינונית</SelectItem>
                            <SelectItem value="low">נמוכה</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex items-center gap-1">
                          <Badge 
                            className={`${priorityInfo.color} border cursor-pointer hover:opacity-80`}
                          >
                            {priorityInfo.label}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0"
                            onClick={() => setEditingPriority(request.id)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </TableCell>

                    <TableCell>
                      {files.length > 0 ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="h-8 px-2 flex items-center gap-2"
                              onClick={() => handleFilesClick(files)}
                            >
                              <Paperclip className="h-4 w-4 text-blue-600" />
                              <span className="text-sm font-medium">{files.length} קבצים</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent side="top">
                            <div className="max-w-md">
                              <div className="font-medium mb-1">קבצים מצורפים:</div>
                              {files.map((file, idx) => (
                                <div key={idx} className="text-sm">{file.file_name}</div>
                              ))}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-gray-400 text-sm">אין קבצים</span>
                      )}
                    </TableCell>

                    <TableCell>
                      <div className="text-sm text-gray-600">
                        {formatDateTime(request.created_at)}
                      </div>
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onViewDetails(request.id)}
                          className="h-8 px-2"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => openDeleteDialog(request.id, request.title)}
                          className="h-8 px-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Files Modal */}
      <Dialog open={showFilesModal} onOpenChange={setShowFilesModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>קבצים מצורפים</DialogTitle>
          </DialogHeader>
          {selectedFiles && (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {selectedFiles.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => handleFileClick(file)}
                >
                  {getFileIcon(file.file_type, file.file_name)}
                  <div className="flex-1">
                    <div className="font-medium text-sm">{file.file_name}</div>
                    {file.file_size && (
                      <div className="text-xs text-gray-500">{formatFileSize(file.file_size)}</div>
                    )}
                  </div>
                  <Download className="h-4 w-4 text-gray-400" />
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Image Preview Modal */}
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

      {/* Delete Confirmation Dialog */}
      <DeleteServiceRequestDialog
        open={deleteDialog.open}
        onOpenChange={(open) => !open && closeDeleteDialog()}
        onConfirm={handleDeleteRequest}
        requestTitle={deleteDialog.requestTitle}
        isDeleting={deleteServiceRequestMutation.isPending}
      />
    </TooltipProvider>
  );
};

export default ContractorServiceRequestsTable;
