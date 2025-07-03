import { useTenantActivity } from '@/hooks/useTenantActivity';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench, MessageSquare, Clock } from 'lucide-react';
import { formatDate } from 'date-fns';
import { he } from 'date-fns/locale';
import { Spinner } from '@/components/ui/spinner';

const TenantRecentActivity = () => {
  const { data: activities, isLoading } = useTenantActivity();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'service_request':
        return Wrench;
      case 'announcement':
        return MessageSquare;
      default:
        return Clock;
    }
  };

  const getActivityText = (activity: any) => {
    if (activity.type === 'service_request') {
      return activity.title;
    }
    return activity.title;
  };

  const formatActivityDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDate(date, 'dd/MM', { locale: he });
    } catch {
      return '';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-600 bg-green-50';
      case 'in_progress':
        return 'text-blue-600 bg-blue-50';
      default:
        return 'text-orange-600 bg-orange-50';
    }
  };

  return (
    <Card className="h-full min-h-[220px]">
      <CardHeader className="pb-4">
        <CardTitle className="text-right text-lg">פעילות אחרונה</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-4">
            <Spinner size="sm" />
          </div>
        ) : activities?.length === 0 ? (
          <div className="text-center py-6 text-gray-500">
            <p className="text-sm">אין פעילות אחרונה</p>
          </div>
        ) : (
          <div className="space-y-3">
            {activities?.slice(0, 4).map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={`${activity.type}-${activity.id}`} 
                     className="flex flex-row-reverse items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="bg-gray-100 p-2 rounded-lg">
                      <Icon className="h-3 w-3 text-gray-600" />
                    </div>
                  </div>
                  <div className="flex-1 text-right min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {getActivityText(activity)}
                    </p>
                    <div className="flex flex-row-reverse items-center gap-2 mt-1">
                      <span className="text-xs text-gray-500">
                        {formatActivityDate(activity.date)}
                      </span>
                      {activity.type === 'service_request' && activity.status && (
                        <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(activity.status)}`}>
                          {activity.status === 'completed' ? 'הושלמה' : 
                           activity.status === 'in_progress' ? 'בטיפול' : 'ממתינה'}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default TenantRecentActivity;
