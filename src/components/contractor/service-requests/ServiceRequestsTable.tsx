
import React, { memo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Eye, Trash2, FileText, ClipboardList } from 'lucide-react';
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
  const getStatusBadge = (status: string) => {
    const info = getStatusInfo(status);
    return (
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const info = getPriorityInfo(priority);
    return (
      <Badge className={`${info.bgColor} border-0 text-xs font-medium px-2 py-1 rounded-md`}>
        {info.label}
      </Badge>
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
      <Card className="bg-white shadow-sm border-gray-200">
        <CardHeader className="border-b border-gray-100 bg-gray-50">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <ClipboardList className="w-5 h-5" />
            ניהול בקשות שירות
          </CardTitle>
        </CardHeader>
        <CardContent className="p-12">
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
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white shadow-sm border-gray-200">
      <CardHeader className="border-b border-gray-100 bg-gray-50">
        <CardTitle className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <ClipboardList className="w-5 h-5" />
          ניהול בקשות שירות
          {selectedIds.length > 0 && (
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              {selectedIds.length} נבחרו
            </Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {/* Table Header */}
        <div className="grid grid-cols-12 gap-4 p-4 bg-gray-50 border-b border-gray-200 text-xs font-semibold text-gray-700">
          <div className="col-span-1 flex items-center justify-center">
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
          <div className="col-span-1 text-center">מס׳</div>
          <div className="col-span-2 text-right">דייר</div>
          <div className="col-span-2 text-right">נושא הבקשה</div>
          <div className="col-span-1 text-center">תאריך</div>
          <div className="col-span-2 text-center">סטטוס</div>
          <div className="col-span-1 text-center">עדיפות</div>
          <div className="col-span-2 text-center">פעולות</div>
        </div>

        {/* Table Body */}
        <div className="divide-y divide-gray-100">
          {requests.map((request, index) => (
            <div key={request.id} className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 transition-colors">
              <div className="col-span-1 flex items-center justify-center">
                <Checkbox
                  checked={selectedIds.includes(request.id)}
                  onCheckedChange={(checked) => handleSelectOne(request.id, !!checked)}
                />
              </div>

              <div className="col-span-1 flex items-center justify-center">
                <span className="text-sm font-medium text-gray-600">
                  {(currentPage - 1) * requestsPerPage + index + 1}
                </span>
              </div>

              <div className="col-span-2 flex items-center text-right">
                <span className="text-sm font-medium text-gray-900">
                  {getTenantName(request.tenant_id)}
                </span>
              </div>

              <div className="col-span-2 flex items-center text-right">
                <div className="w-full">
                  <p className="text-sm font-medium text-gray-900 line-clamp-1">
                    {request.title}
                  </p>
                  <p className="text-xs text-gray-500 line-clamp-1 mt-1">
                    {getCategoryName(request.category)}
                  </p>
                </div>
              </div>

              <div className="col-span-1 flex items-center justify-center">
                <span className="text-xs text-gray-600">
                  {formatDate(request.created_at || '')}
                </span>
              </div>

              <div className="col-span-2 flex items-center justify-center">
                {getStatusBadge(request.status || 'pending')}
              </div>

              <div className="col-span-1 flex items-center justify-center">
                {getPriorityBadge(request.priority || 'medium')}
              </div>

              <div className="col-span-2 flex items-center justify-center gap-2">
                <Button
                  size="sm"
                  className="w-8 h-8 p-0 bg-blue-600 hover:bg-blue-700 text-white rounded-md"
                  onClick={() => onViewRequest(request)}
                >
                  <Eye className="w-4 h-4" />
                </Button>
                
                <QuickActionsMenu
                  request={request}
                  onView={onViewRequest}
                  onStatusChange={onQuickStatusChange}
                  onDelete={onDeleteRequest ? () => onDeleteRequest(request) : undefined}
                />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
});

ServiceRequestsTable.displayName = 'ServiceRequestsTable';

export default ServiceRequestsTable;
