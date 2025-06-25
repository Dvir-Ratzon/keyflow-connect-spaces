
import React, { memo } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { MoreHorizontal, Eye, Edit, Check, Clock, Ban, Trash2, FileText } from 'lucide-react';
import { Database } from '@/integrations/supabase/types';

type ServiceRequest = Database['public']['Tables']['service_requests']['Row'];
type ServiceRequestStatus = Database['public']['Enums']['service_request_status'];

interface QuickActionsMenuProps {
  request: ServiceRequest;
  onView: (request: ServiceRequest) => void;
  onStatusChange: (requestId: string, status: ServiceRequestStatus) => void;
  onDelete?: (requestId: string) => void;
}

const QuickActionsMenu = memo(({
  request,
  onView,
  onStatusChange,
  onDelete
}: QuickActionsMenuProps) => {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="w-8 h-8 p-0">
          <MoreHorizontal className="w-4 h-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={() => onView(request)}>
          <Eye className="w-4 h-4 ml-2" />
          צפה בפרטים
        </DropdownMenuItem>
        
        <DropdownMenuSeparator />
        
        <DropdownMenuItem 
          onClick={() => onStatusChange(request.id, 'in_progress')}
          disabled={request.status === 'in_progress'}
        >
          <Clock className="w-4 h-4 ml-2" />
          העבר לטיפול
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          onClick={() => onStatusChange(request.id, 'completed')}
          disabled={request.status === 'completed'}
        >
          <Check className="w-4 h-4 ml-2" />
          סמן כהושלם
        </DropdownMenuItem>
        
        <DropdownMenuItem 
          onClick={() => onStatusChange(request.id, 'cancelled')}
          disabled={request.status === 'cancelled'}
        >
          <Ban className="w-4 h-4 ml-2" />
          בטל בקשה
        </DropdownMenuItem>
        
        {onDelete && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onDelete(request.id)}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="w-4 h-4 ml-2" />
              מחק בקשה
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

QuickActionsMenu.displayName = 'QuickActionsMenu';

export default QuickActionsMenu;
