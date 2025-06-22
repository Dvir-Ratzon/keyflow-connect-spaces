
import { useNotifications } from '@/hooks/useNotifications';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';
import { Database } from '@/integrations/supabase/types';
import { cn } from '@/lib/utils';

type Notification = Database['public']['Tables']['notifications']['Row'];

interface NotificationItemProps {
  notification: Notification;
  onClick?: () => void;
}

export const NotificationItem = ({ notification, onClick }: NotificationItemProps) => {
  const { markAsRead } = useNotifications();

  const handleClick = () => {
    if (!notification.is_read) {
      markAsRead(notification.id);
    }
    onClick?.();
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'service_request_created':
        return '🔧';
      case 'service_request_updated':
        return '📋';
      case 'announcement_created':
        return '📢';
      case 'tenant_joined':
        return '👤';
      case 'project_updated':
        return '🏗️';
      default:
        return '📬';
    }
  };

  const formatTime = (dateString: string) => {
    try {
      return formatDistanceToNow(new Date(dateString), { 
        addSuffix: true, 
        locale: he 
      });
    } catch {
      return 'זמן לא ידוע';
    }
  };

  return (
    <div
      className={cn(
        "p-3 hover:bg-gray-50 cursor-pointer transition-colors",
        !notification.is_read && "bg-blue-50 border-r-2 border-blue-500"
      )}
      onClick={handleClick}
    >
      <div className="flex items-start gap-3 text-right">
        <div className="text-lg flex-shrink-0">
          {getNotificationIcon(notification.type)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className="text-sm font-medium text-gray-900 truncate text-right">
              {notification.title}
            </h4>
            {!notification.is_read && (
              <Badge variant="secondary" className="text-xs">
                חדש
              </Badge>
            )}
          </div>
          <p className="text-sm text-gray-600 mb-1 text-right">
            {notification.message}
          </p>
          <p className="text-xs text-gray-400 text-right">
            {formatTime(notification.created_at)}
          </p>
        </div>
      </div>
    </div>
  );
};
