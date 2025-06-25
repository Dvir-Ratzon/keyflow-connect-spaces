
import React, { memo, useState } from 'react';
import { Button } from '@/components/ui/button';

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
}

const ServiceRequestsTable = memo(({
  requests,
  currentPage,
  requestsPerPage,
  onViewRequest,
  onDeleteRequest
}: ServiceRequestsTableProps) => {
  const [editingStatus, setEditingStatus] = useState<string | null>(null);
  const [editingPriority, setEditingPriority] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      pending: { label: 'ממתין', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      in_progress: { label: 'בטיפול', color: 'bg-blue-50 text-blue-700 border-blue-200' },
      completed: { label: 'הושלם', color: 'bg-green-50 text-green-700 border-green-200' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.pending;
    
    return { label: config.label, color: config.color };
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      low: { label: 'נמוך', color: 'bg-gray-50 text-gray-700 border-gray-200' },
      medium: { label: 'בינוני', color: 'bg-orange-50 text-orange-700 border-orange-200' },
      urgent: { label: 'דחוף', color: 'bg-red-50 text-red-700 border-red-200' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig] || priorityConfig.medium;
    
    return { label: config.label, color: config.color };
  };

  const handleStatusChange = (requestId: string, newStatus: string) => {
    // Here you would typically call an API to update the status
    console.log(`Updating request ${requestId} status to ${newStatus}`);
    setEditingStatus(null);
  };

  const handlePriorityChange = (requestId: string, newPriority: string) => {
    // Here you would typically call an API to update the priority
    console.log(`Updating request ${requestId} priority to ${newPriority}`);
    setEditingPriority(null);
  };

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-12">
        <div className="text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <i className="fas fa-clipboard-list text-gray-400 text-2xl"></i>
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-900 mb-1">לא נמצאו בקשות</p>
              <p className="text-sm text-gray-500">לא נמצאו בקשות התואמות את החיפוש או הסינון שלך</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg overflow-hidden">
      {/* Table Header */}
      <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-gray-200">
        <div className="grid grid-cols-12 gap-6 p-4 text-right">
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">מס׳</div>
          <div className="col-span-2 text-sm font-bold text-gray-900 text-right">דייר ודירה</div>
          <div className="col-span-3 text-sm font-bold text-gray-900 text-right">נושא הבקשה</div>
          <div className="col-span-2 text-sm font-bold text-gray-900 text-center">תאריך</div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">סטטוס</div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">עדיפות</div>
          <div className="col-span-2 text-sm font-bold text-gray-900 text-center">פעולות</div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200">
        {requests.map((request, index) => {
          const statusBadge = getStatusBadge(request.status);
          const priorityBadge = getPriorityBadge(request.priority);

          return (
            <div 
              key={request.id} 
              className="grid grid-cols-12 gap-6 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300"
            >
              <div className="col-span-1 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-500">
                  {(currentPage - 1) * requestsPerPage + index + 1}
                </span>
              </div>

              <div className="col-span-2 flex items-center">
                <div className="text-right w-full">
                  <p className="text-sm font-semibold text-gray-900 text-right">
                    {request.tenant}
                  </p>
                  <p className="text-xs text-gray-500 text-right">דירה {request.apartment}</p>
                </div>
              </div>

              <div className="col-span-3 flex items-center">
                <div className="text-right w-full">
                  <p className="text-sm font-semibold text-gray-900 line-clamp-1 text-right">
                    {request.subject}
                  </p>
                  <p className="text-xs text-gray-500 line-clamp-1 text-right">
                    {request.description}
                  </p>
                </div>
              </div>

              <div className="col-span-2 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-900">
                    {new Date(request.date).toLocaleDateString('he-IL')}
                  </p>
                </div>
              </div>

              <div className="col-span-1 flex items-center justify-center relative">
                {editingStatus === request.id ? (
                  <div className="relative">
                    <select 
                      className="text-xs border border-gray-300 rounded-lg px-2 py-1 bg-white"
                      defaultValue={request.status}
                      onChange={(e) => handleStatusChange(request.id, e.target.value)}
                      onBlur={() => setEditingStatus(null)}
                      autoFocus
                    >
                      <option value="pending">ממתין</option>
                      <option value="in_progress">בטיפול</option>
                      <option value="completed">הושלם</option>
                    </select>
                  </div>
                ) : (
                  <span 
                    className={`${statusBadge.color} border font-medium px-3 py-1 text-xs rounded-full flex items-center gap-1 w-fit cursor-pointer hover:opacity-80 transition-opacity`}
                    onClick={() => setEditingStatus(request.id)}
                  >
                    {statusBadge.label}
                  </span>
                )}
              </div>

              <div className="col-span-1 flex items-center justify-center relative">
                {editingPriority === request.id ? (
                  <div className="relative">
                    <select 
                      className="text-xs border border-gray-300 rounded-lg px-2 py-1 bg-white"
                      defaultValue={request.priority}
                      onChange={(e) => handlePriorityChange(request.id, e.target.value)}
                      onBlur={() => setEditingPriority(null)}
                      autoFocus
                    >
                      <option value="urgent">דחוף</option>
                      <option value="medium">בינוני</option>
                      <option value="low">נמוך</option>
                    </select>
                  </div>
                ) : (
                  <span 
                    className={`${priorityBadge.color} border font-medium px-3 py-1 text-xs rounded-full flex items-center gap-1 w-fit cursor-pointer hover:opacity-80 transition-opacity`}
                    onClick={() => setEditingPriority(request.id)}
                  >
                    <i className="fas fa-tag text-xs"></i>
                    {priorityBadge.label}
                  </span>
                )}
              </div>

              <div className="col-span-2 flex items-center justify-center gap-2">
                <Button
                  className="h-8 px-3 text-xs rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                  onClick={() => onViewRequest(request)}
                  variant="outline"
                  size="sm"
                >
                  <i className="fas fa-eye ml-1"></i>
                  צפה
                </Button>
                
                <Button
                  className="h-8 px-3 text-xs rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                  onClick={() => onDeleteRequest(request.id)}
                  variant="outline"
                  size="sm"
                >
                  <i className="fas fa-trash ml-1"></i>
                  מחק
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
});

ServiceRequestsTable.displayName = 'ServiceRequestsTable';

export default ServiceRequestsTable;
