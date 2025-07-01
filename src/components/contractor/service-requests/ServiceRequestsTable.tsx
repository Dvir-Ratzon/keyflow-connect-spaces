import React, { memo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useQueryClient } from '@tanstack/react-query';

interface ServiceRequest {
  id: string;
  tenant: string;
  apartment: string;
  subject: string;
  description: string;
  date: string;
  status: string;
  priority: string;
}

interface ServiceRequestsTableProps {
  requests: ServiceRequest[];
  currentPage: number;
  requestsPerPage: number;
  onViewRequest: (request: ServiceRequest) => void;
  onDeleteRequest: (requestId: string) => void;
  onRequestsUpdate?: () => void;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onQuickStatusChange?: (requestId: string, status: string) => Promise<void>;
}

const ServiceRequestsTable = memo(({
  requests,
  currentPage,
  requestsPerPage,
  onViewRequest,
  onDeleteRequest,
  onRequestsUpdate,
  selectedIds = [],
  onSelectionChange,
  onQuickStatusChange
}: ServiceRequestsTableProps) => {
  const [editingStatus, setEditingStatus] = useState<string | null>(null);
  const [editingPriority, setEditingPriority] = useState<string | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [updating, setUpdating] = useState<string | null>(null);
  const queryClient = useQueryClient();

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { 
        label: 'ממתין', 
        color: 'bg-gradient-to-r from-amber-50 to-orange-50 text-amber-800 border-amber-200 shadow-sm',
        icon: 'fas fa-clock'
      },
      in_progress: { 
        label: 'בטיפול', 
        color: 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 border-blue-200 shadow-sm',
        icon: 'fas fa-tools'
      },
      completed: { 
        label: 'הושלם', 
        color: 'bg-gradient-to-r from-green-50 to-emerald-50 text-green-800 border-green-200 shadow-sm',
        icon: 'fas fa-check-circle'
      }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return { label: config.label, color: config.color, icon: config.icon };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { 
        label: 'נמוך', 
        color: 'bg-gradient-to-r from-gray-50 to-slate-50 text-gray-700 border-gray-200 shadow-sm',
        icon: 'fas fa-arrow-down'
      },
      medium: { 
        label: 'בינוני', 
        color: 'bg-gradient-to-r from-yellow-50 to-amber-50 text-yellow-800 border-yellow-200 shadow-sm',
        icon: 'fas fa-minus'
      },
      urgent: { 
        label: 'דחוף', 
        color: 'bg-gradient-to-r from-red-50 to-pink-50 text-red-800 border-red-200 shadow-sm',
        icon: 'fas fa-exclamation-triangle'
      }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    
    return { label: config.label, color: config.color, icon: config.icon };
  };

  const handleStatusChange = async (requestId: string, newStatus: string) => {
    if (onQuickStatusChange) {
      try {
        setUpdating(requestId);
        await onQuickStatusChange(requestId, newStatus);
        setEditingStatus(null);
      } catch (error) {
        console.error('Error updating status:', error);
      } finally {
        setUpdating(null);
      }
    } else {
      // Fallback to direct Supabase call
      try {
        setUpdating(requestId);
        const { error } = await supabase
          .from('service_requests')
          .update({ status: newStatus as 'pending' | 'in_progress' | 'completed' | 'cancelled' })
          .eq('id', requestId);

        if (error) {
          console.error('Error updating status:', error);
          toast.error('שגיאה בעדכון הסטטוס');
          return;
        }

        toast.success('הסטטוס עודכן בהצלחה');
        setEditingStatus(null);
        
        if (onRequestsUpdate) {
          onRequestsUpdate();
        }
      } catch (error) {
        console.error('Error updating status:', error);
        toast.error('שגיאה בעדכון הסטטוס');
      } finally {
        setUpdating(null);
      }
    }
  };

  const handlePriorityChange = async (requestId: string, newPriority: string) => {
    try {
      setUpdating(requestId);
      const { error } = await supabase
        .from('service_requests')
        .update({ priority: newPriority as 'low' | 'medium' | 'urgent' | 'high' })
        .eq('id', requestId);

      if (error) {
        console.error('Error updating priority:', error);
        toast.error('שגיאה בעדכון העדיפות');
        return;
      }

      toast.success('העדיפות עודכנה בהצלחה');
      setEditingPriority(null);
      
      if (onRequestsUpdate) {
        onRequestsUpdate();
      }
    } catch (error) {
      console.error('Error updating priority:', error);
      toast.error('שגיאה בעדכון העדיפות');
    } finally {
      setUpdating(null);
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    try {
      setDeleting(true);
      console.log('Deleting request:', requestId);

      const { error } = await supabase
        .from('service_requests')
        .delete()
        .eq('id', requestId);

      if (error) {
        console.error('Error deleting request:', error);
        toast.error('שגיאה במחיקת הבקשה');
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ['contractor-dashboard-stats'] });

      toast.success('הבקשה נמחקה בהצלחה');
      setShowDeleteConfirm(null);
      
      if (onRequestsUpdate) {
        onRequestsUpdate();
      }
    } catch (error) {
      console.error('Error deleting request:', error);
      toast.error('שגיאה במחיקת הבקשה');
    } finally {
      setDeleting(false);
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (onSelectionChange) {
      onSelectionChange(checked ? requests.map(r => r.id) : []);
    }
  };

  const handleSelectRow = (requestId: string, checked: boolean) => {
    if (onSelectionChange) {
      if (checked) {
        onSelectionChange([...selectedIds, requestId]);
      } else {
        onSelectionChange(selectedIds.filter(id => id !== requestId));
      }
    }
  };

  const isAllSelected = requests.length > 0 && selectedIds.length === requests.length;
  const isPartiallySelected = selectedIds.length > 0 && selectedIds.length < requests.length;

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-gray-200 shadow-xl p-12 transition-all duration-300 hover:shadow-2xl">
        <div className="text-center">
          <div className="flex flex-col items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center shadow-lg">
              <i className="fas fa-clipboard-list text-blue-500 text-3xl"></i>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-gray-900">לא נמצאו בקשות</h3>
              <p className="text-gray-500 max-w-md">לא נמצאו בקשות התואמות את החיפוש או הסינון שלך. נסה לשנות את הקריטריונים או לנקות את הפילטרים.</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden transition-all duration-300 hover:shadow-2xl">
        {/* Enhanced Table Header */}
        <div className="bg-gradient-to-l from-blue-600 via-indigo-600 to-purple-600 text-white border-b">
          <div className="grid grid-cols-12 gap-4 p-5 text-right">
            {onSelectionChange && (
              <div className="col-span-1 text-sm font-bold text-center flex items-center justify-center">
                <Checkbox
                  checked={isAllSelected}
                  onCheckedChange={handleSelectAll}
                  className="border-white data-[state=checked]:bg-white data-[state=checked]:text-blue-600"
                />
              </div>
            )}
            <div className={`${onSelectionChange ? 'col-span-1' : 'col-span-1'} text-sm font-bold text-center flex items-center justify-center`}>
              <i className="fas fa-hashtag mr-1"></i>
              מס׳
            </div>
            <div className="col-span-2 text-sm font-bold text-right flex items-center justify-end">
              <i className="fas fa-user mr-2"></i>
              דייר ודירה
            </div>
            <div className="col-span-3 text-sm font-bold text-right flex items-center justify-end">
              <i className="fas fa-clipboard mr-2"></i>
              פרטי הבקשה
            </div>
            <div className="col-span-2 text-sm font-bold text-center flex items-center justify-center">
              <i className="fas fa-calendar mr-2"></i>
              תאריך
            </div>
            <div className="col-span-1 text-sm font-bold text-center flex items-center justify-center">
              <i className="fas fa-flag mr-2"></i>
              סטטוס
            </div>
            <div className="col-span-1 text-sm font-bold text-center flex items-center justify-center">
              <i className="fas fa-exclamation-circle mr-2"></i>
              עדיפות
            </div>
            <div className="col-span-1 text-sm font-bold text-center flex items-center justify-center">
              <i className="fas fa-cogs mr-2"></i>
              פעולות
            </div>
          </div>
        </div>

        {/* Enhanced Table Body */}
        <div className="divide-y divide-gray-100">
          {requests.map((request, index) => {
            const statusBadge = getStatusBadge(request.status);
            const priorityBadge = getPriorityBadge(request.priority);
            const isUpdatingThis = updating === request.id;
            const isSelected = selectedIds.includes(request.id);

            return (
              <div 
                key={request.id} 
                className={`grid grid-cols-12 gap-4 p-5 transition-all duration-300 ${
                  isUpdatingThis 
                    ? 'bg-blue-50 border-l-4 border-blue-400' 
                    : isSelected
                    ? 'bg-blue-25 border-l-4 border-blue-300'
                    : 'hover:bg-gradient-to-l hover:from-gray-50 hover:to-blue-50'
                }`}
              >
                {/* Selection Checkbox */}
                {onSelectionChange && (
                  <div className="col-span-1 flex items-center justify-center">
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleSelectRow(request.id, checked as boolean)}
                    />
                  </div>
                )}

                {/* Row Number */}
                <div className={`${onSelectionChange ? 'col-span-1' : 'col-span-1'} flex items-center justify-center`}>
                  <div className="w-8 h-8 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center shadow-sm">
                    <span className="text-sm font-bold text-gray-700">
                      {(currentPage - 1) * requestsPerPage + index + 1}
                    </span>
                  </div>
                </div>

                {/* Tenant Info */}
                <div className="col-span-2 flex items-center">
                  <div className="text-right w-full space-y-1">
                    <div className="flex items-center justify-end">
                      <span className="text-sm font-bold text-gray-900">{request.tenant}</span>
                      <i className="fas fa-user text-blue-500 mr-2"></i>
                    </div>
                    <div className="flex items-center justify-end">
                      <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                        {request.apartment !== 'לא צוין' ? `דירה ${request.apartment}` : 'דירה לא צוינה'}
                      </span>
                      <i className="fas fa-building text-gray-400 mr-2 text-xs"></i>
                    </div>
                  </div>
                </div>

                {/* Request Details */}
                <div className="col-span-3 flex items-center">
                  <div className="text-right w-full space-y-1">
                    <p className="text-sm font-bold text-gray-900 line-clamp-1">
                      {request.subject}
                    </p>
                    <p className="text-xs text-gray-600 line-clamp-2 leading-relaxed">
                      {request.description}
                    </p>
                  </div>
                </div>

                {/* Date */}
                <div className="col-span-2 flex items-center justify-center">
                  <div className="text-center bg-gray-50 px-3 py-2 rounded-lg shadow-sm">
                    <div className="flex items-center justify-center mb-1">
                      <i className="fas fa-calendar-alt text-blue-500 text-xs"></i>
                    </div>
                    <p className="text-sm font-medium text-gray-900">
                      {new Date(request.date).toLocaleDateString('he-IL')}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(request.date).toLocaleTimeString('he-IL', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </p>
                  </div>
                </div>

                {/* Status */}
                <div className="col-span-1 flex items-center justify-center relative">
                  {editingStatus === request.id ? (
                    <div className="relative">
                      <select 
                        className="text-xs border-2 border-blue-300 rounded-lg px-3 py-2 bg-white shadow-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                        defaultValue={request.status}
                        onChange={(e) => handleStatusChange(request.id, e.target.value)}
                        onBlur={() => setEditingStatus(null)}
                        autoFocus
                        disabled={isUpdatingThis}
                      >
                        <option value="pending">ממתין</option>
                        <option value="in_progress">בטיפול</option>
                        <option value="completed">הושלם</option>
                      </select>
                      {isUpdatingThis && (
                        <div className="absolute -left-8 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div 
                      className={`${statusBadge.color} border-2 font-bold px-3 py-2 text-xs rounded-xl flex items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg`}
                      onClick={() => !isUpdatingThis && setEditingStatus(request.id)}
                    >
                      <i className={`${statusBadge.icon} text-xs`}></i>
                      {statusBadge.label}
                    </div>
                  )}
                </div>

                {/* Priority */}
                <div className="col-span-1 flex items-center justify-center relative">
                  {editingPriority === request.id ? (
                    <div className="relative">
                      <select 
                        className="text-xs border-2 border-orange-300 rounded-lg px-3 py-2 bg-white shadow-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                        defaultValue={request.priority}
                        onChange={(e) => handlePriorityChange(request.id, e.target.value)}
                        onBlur={() => setEditingPriority(null)}
                        autoFocus
                        disabled={isUpdatingThis}
                      >
                        <option value="urgent">דחוף</option>
                        <option value="medium">בינוני</option>
                        <option value="low">נמוך</option>
                      </select>
                      {isUpdatingThis && (
                        <div className="absolute -left-8 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-orange-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div 
                      className={`${priorityBadge.color} border-2 font-bold px-3 py-2 text-xs rounded-xl flex items-center gap-2 cursor-pointer hover:scale-105 transition-all duration-200 shadow-md hover:shadow-lg`}
                      onClick={() => !isUpdatingThis && setEditingPriority(request.id)}
                    >
                      <i className={`${priorityBadge.icon} text-xs`}></i>
                      {priorityBadge.label}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center justify-center gap-2">
                  <Button
                    className="h-8 px-3 text-xs rounded-lg border-2 border-blue-200 text-blue-700 bg-gradient-to-r from-blue-50 to-indigo-50 hover:from-blue-100 hover:to-indigo-100 hover:border-blue-300 transition-all duration-200 shadow-md hover:shadow-lg hover:scale-105"
                    onClick={() => onViewRequest(request)}
                    variant="outline"
                    size="sm"
                  >
                    <i className="fas fa-eye ml-1"></i>
                    צפייה
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Enhanced Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm transition-all duration-300" dir="rtl">
          <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-2xl transform transition-all duration-300 scale-100">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
                <i className="fas fa-exclamation-triangle text-red-600 text-2xl"></i>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">אישור מחיקה</h3>
              <p className="text-gray-700 mb-2">
                האם אתה בטוח שברצונך למחוק את בקשת השירות הזאת?
              </p>
              <p className="text-sm text-gray-500">
                פעולה זו לא ניתנת לביטול ותמחק את כל הנתונים הקשורים לבקשה.
              </p>
            </div>
            
            <div className="flex justify-center gap-4">
              <Button
                onClick={() => setShowDeleteConfirm(null)}
                variant="outline"
                className="px-6 py-3 border-2 border-gray-300 hover:border-gray-400 hover:bg-gray-50 transition-all duration-200 rounded-xl"
                disabled={deleting}
              >
                <i className="fas fa-times ml-2"></i>
                ביטול
              </Button>
              <Button
                onClick={() => handleDeleteRequest(showDeleteConfirm)}
                className="bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-700 hover:to-pink-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
                disabled={deleting}
              >
                {deleting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin ml-2"></div>
                    מוחק...
                  </>
                ) : (
                  <>
                    <i className="fas fa-trash ml-2"></i>
                    מחק סופית
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
});

ServiceRequestsTable.displayName = 'ServiceRequestsTable';

export default ServiceRequestsTable;
