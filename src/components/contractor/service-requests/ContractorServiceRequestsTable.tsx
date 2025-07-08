
import React, { useState } from 'react';
import { Card } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { MessageSquare, Image, FileText, Download, Edit, User, Building2, Trash, ClipboardList } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useDeleteServiceRequest } from '@/hooks/useDeleteServiceRequest';
import DeleteServiceRequestDialog from './DeleteServiceRequestDialog';
import { getCategoryName } from '@/lib/serviceRequestUtils';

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
  onOpenResponses: (requestId: string) => void;
}

const ContractorServiceRequestsTable = ({
  requests,
  getTenantName,
  getUnitNumber,
  onRequestUpdate,
  onOpenResponses
}: ContractorServiceRequestsTableProps) => {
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
        .eq('id', requestId);

      if (error) throw error;

      // Show appropriate success message
      if (newStatus === 'completed') {
        toast.success('הפנייה הושלמה והעדיפות עודכנה לנמוכה');
      } else {
        toast.success('הסטטוס עודכן בהצלחה');
      }
      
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

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('he-IL', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (requests.length === 0) {
    return (
      <div dir="rtl">
        <Card className="border-0 shadow-md">
          <div className="p-12 text-center">
            <div className="flex flex-col items-center gap-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center">
                <ClipboardList className="w-8 h-8 text-blue-500" />
              </div>
              <div className="text-center space-y-2">
                <h3 className="text-xl font-bold text-gray-900">לא נמצאו בקשות</h3>
                <p className="text-gray-500 max-w-md">
                  לא נמצאו בקשות התואמות את החיפוש או הסינון שלך. נסה לשנות את הקריטריונים או לנקות את הפילטרים.
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div dir="rtl">
      <Card className="border-0 shadow-md">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-600" />
            בקשות שירות ({requests.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead className="text-right font-bold px-6 py-4">דייר</TableHead>
                <TableHead className="text-right font-bold px-6 py-4">כותרת</TableHead>
                <TableHead className="text-center font-bold px-6 py-4">סטטוס</TableHead>
                <TableHead className="text-center font-bold px-6 py-4">עדיפות</TableHead>
                <TableHead className="text-center font-bold px-6 py-4">נוצר</TableHead>
                <TableHead className="text-center font-bold px-6 py-4">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {requests.map((request, index) => {
                const statusInfo = getStatusInfo(request.status);
                const priorityInfo = getPriorityInfo(request.priority);
                
                console.log('=== TENANT NAME DEBUG ===');
                console.log('Request ID:', request.id);
                console.log('Tenant ID:', request.tenant_id);
                
                const tenantName = getTenantName(request.tenant_id);
                console.log('Resolved tenant name:', tenantName);
                console.log('========================');
                
                const unitNumber = getUnitNumber(request.tenant_id, request.project_id);

                return (
                  <TableRow 
                    key={request.id} 
                    className={`hover:bg-gray-50/50 transition-all duration-200 ${
                      index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'
                    }`}
                  >
                    <TableCell className="text-right px-6 py-4">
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

                    <TableCell className="text-right px-6 py-4">
                      <div className="font-medium max-w-48 truncate">
                        {request.title}
                      </div>
                    </TableCell>

                    <TableCell className="text-center px-6 py-4">
                      {editingStatus === request.id ? (
                        <Select
                          value={request.status}
                          onValueChange={(value) => handleStatusUpdate(request.id, value)}
                          onOpenChange={(open) => !open && setEditingStatus(null)}
                          disabled={updating}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-32 h-8 text-right" dir="rtl">
                            <SelectValue className="text-right" dir="rtl" />
                          </SelectTrigger>
                          <SelectContent side="bottom" className="text-right" dir="rtl">
                            <SelectItem value="pending" className="text-right" dir="rtl">ממתין</SelectItem>
                            <SelectItem value="in_progress" className="text-right" dir="rtl">בטיפול</SelectItem>
                            <SelectItem value="completed" className="text-right" dir="rtl">הושלם</SelectItem>
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex items-center gap-1 justify-center">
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

                    <TableCell className="text-center px-6 py-4">
                      {editingPriority === request.id ? (
                        <Select
                          value={request.priority}
                          onValueChange={(value) => handlePriorityUpdate(request.id, value)}
                          onOpenChange={(open) => !open && setEditingPriority(null)}
                          disabled={updating}
                          dir="rtl"
                        >
                          <SelectTrigger className="w-32 h-8 text-right" dir="rtl">
                            <SelectValue className="text-right" dir="rtl" />
                          </SelectTrigger>
                          <SelectContent side="bottom" className="text-right" dir="rtl">
                            {/* Only show appropriate priority options based on status */}
                            {request.status === 'completed' ? (
                              <>
                                <SelectItem value="low" className="text-right" dir="rtl">נמוכה</SelectItem>
                                <SelectItem value="medium" className="text-right" dir="rtl">בינונית</SelectItem>
                              </>
                            ) : (
                              <>
                                <SelectItem value="high" className="text-right" dir="rtl">גבוהה</SelectItem>
                                <SelectItem value="medium" className="text-right" dir="rtl">בינונית</SelectItem>
                                <SelectItem value="low" className="text-right" dir="rtl">נמוכה</SelectItem>
                              </>
                            )}
                          </SelectContent>
                        </Select>
                      ) : (
                        <div className="flex items-center gap-1 justify-center">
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

                    <TableCell className="text-center px-6 py-4">
                      <div className="text-sm text-gray-600">
                        {formatDateTime(request.created_at)}
                      </div>
                    </TableCell>

                    <TableCell className="text-center px-6 py-4">
                      <div className="flex items-center gap-1 justify-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onOpenResponses(request.id)}
                          className="h-8 px-3 text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-medium"
                        >
                          <MessageSquare className="h-4 w-4 ml-1" />
                          צפה והגב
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
      </Card>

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
        requestId={deleteDialog.requestId}
        isDeleting={deleteServiceRequestMutation.isPending}
      />
    </div>
  );
};

export default ContractorServiceRequestsTable;
