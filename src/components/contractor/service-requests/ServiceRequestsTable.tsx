
import React, { memo } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, Trash2, FileText, ClipboardList, MoreHorizontal, Hourglass, CircleDot, Check, Tag } from 'lucide-react';
import { getStatusInfo, getPriorityInfo, getCategoryName, formatDate } from '@/lib/statusUtils';
import { Database } from '@/integrations/supabase/types';
import QuickActionsMenu from './QuickActionsMenu';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];

interface ServiceRequestsTableProps {
  requests: ServiceRequest[];
  currentPage: number;
  requestsPerPage: number;
  selectedIds: string[];
  onViewRequest: (request: ServiceRequest) => void;
  onDeleteRequest?: (request: ServiceRequest) => void;
  onSelectionChange: (selectedIds: string[]) => void;
  onQuickStatusChange: (requestId: string, status: string) => void;
  getTenantName: (tenantId: string) => string;
}

const ServiceRequestsTable = memo(({
  requests,
  currentPage,
  requestsPerPage,
  selectedIds,
  onViewRequest,
  onDeleteRequest,
  onSelectionChange,
  onQuickStatusChange,
  getTenantName
}: ServiceRequestsTableProps) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Hourglass className="w-4 h-4" />;
      case 'in_progress':
        return <CircleDot className="w-4 h-4" />;
      case 'completed':
        return <Check className="w-4 h-4" />;
      default:
        return <Hourglass className="w-4 h-4" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const info = getStatusInfo(status);
    const icon = getStatusIcon(status);
    
    return (
      <span className={`${info.bgColor} border-0 font-medium px-3 py-1 text-xs rounded-full flex items-center gap-1`}>
        {icon}
        {info.label}
      </span>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const info = getPriorityInfo(priority);
    return (
      <span className={`${info.bgColor} border-0 font-medium px-3 py-1 text-xs rounded-full flex items-center gap-1`}>
        <Tag className="w-3 h-3" />
        {info.label}
      </span>
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = requests.map(req => req.id);
      onSelectionChange(allIds);
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectOne = (requestId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedIds, requestId]);
    } else {
      onSelectionChange(selectedIds.filter(id => id !== requestId));
    }
  };

  const isAllSelected = requests.length > 0 && selectedIds.length === requests.length;
  const isSomeSelected = selectedIds.length > 0 && selectedIds.length < requests.length;

  if (requests.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-12">
        <div className="text-center">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <FileText className="w-8 h-8 text-gray-400" />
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
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">
            <Checkbox
              checked={isAllSelected}
              onCheckedChange={handleSelectAll}
              ref={(el) => {
                if (el) {
                  const checkboxEl = el.querySelector('input[type="checkbox"]') as HTMLInputElement;
                  if (checkboxEl) {
                    checkboxEl.indeterminate = isSomeSelected;
                  }
                }
              }}
            />
          </div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">מס׳</div>
          <div className="col-span-2 text-sm font-bold text-gray-900 text-right">דייר ודירה</div>
          <div className="col-span-3 text-sm font-bold text-gray-900 text-right">נושא הבקשה</div>
          <div className="col-span-2 text-sm font-bold text-gray-900 text-center">תאריך</div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">סטטוס</div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">עדיפות</div>
          <div className="col-span-1 text-sm font-bold text-gray-900 text-center">פעולות</div>
        </div>
      </div>

      {/* Table Body */}
      <div className="divide-y divide-gray-200">
        {requests.map((request, index) => (
          <div 
            key={request.id} 
            className="grid grid-cols-12 gap-6 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 cursor-pointer"
          >
            <div className="col-span-1 flex items-center justify-center">
              <Checkbox
                checked={selectedIds.includes(request.id)}
                onCheckedChange={(checked) => handleSelectOne(request.id, !!checked)}
              />
            </div>

            <div className="col-span-1 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-500">
                {(currentPage - 1) * requestsPerPage + index + 1}
              </span>
            </div>

            <div className="col-span-2 flex items-center">
              <div className="text-right w-full">
                <p className="text-sm font-semibold text-gray-900 text-right">
                  {getTenantName(request.tenant_id)}
                </p>
                <p className="text-xs text-gray-500 text-right">דירה {request.project_id?.slice(-2) || '—'}</p>
              </div>
            </div>

            <div className="col-span-3 flex items-center">
              <div className="text-right w-full">
                <p className="text-sm font-semibold text-gray-900 line-clamp-1 text-right">
                  {request.title}
                </p>
                <p className="text-xs text-gray-500 line-clamp-1 text-right">
                  {request.description}
                </p>
              </div>
            </div>

            <div className="col-span-2 flex items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium text-gray-900">
                  {formatDate(request.created_at || '')}
                </p>
              </div>
            </div>

            <div className="col-span-1 flex items-center justify-center">
              {getStatusBadge(request.status || 'pending')}
            </div>

            <div className="col-span-1 flex items-center justify-center">
              {getPriorityBadge(request.priority || 'medium')}
            </div>

            <div className="col-span-1 flex items-center justify-center gap-2">
              <Button
                className="h-8 px-3 text-xs rounded-lg border border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                onClick={() => onViewRequest(request)}
                variant="outline"
                size="sm"
              >
                <Eye className="w-3 h-3 ml-1" />
                צפה
              </Button>
              
              {onDeleteRequest && (
                <Button
                  className="h-8 px-3 text-xs rounded-lg border border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                  onClick={() => onDeleteRequest(request)}
                  variant="outline"
                  size="sm"
                >
                  <Trash2 className="w-3 h-3 ml-1" />
                  מחק
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
});

ServiceRequestsTable.displayName = 'ServiceRequestsTable';

export default ServiceRequestsTable;
