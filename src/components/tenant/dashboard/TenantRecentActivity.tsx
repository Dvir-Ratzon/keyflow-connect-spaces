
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
      return `פנייה: ${activity.title}`;
    }
    return `הודעה: ${activity.title}`;
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'ממתינה לטיפול';
      case 'in_progress':
        return 'בטיפול';
      case 'completed':
        return 'הושלמה';
      case 'cancelled':
        return 'בוטלה';
      default:
        return status;
    }
  };

  const formatActivityDate = (dateString: string) => {
    try {
      const date = new Date(dateString);
      return formatDate(date, 'dd/MM/yyyy HH:mm', { locale: he });
    } catch {
      return 'תאריך לא זמין';
    }
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="text-right flex flex-row-reverse items-center gap-2">
          <Clock className="h-5 w-5" />
          פעילות אחרונה
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex justify-center py-8">
            <Spinner />
          </div>
        ) : activities?.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
            <p>אין פעילות אחרונה</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities?.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              return (
                <div key={`${activity.type}-${activity.id}`} 
                     className="flex flex-row-reverse items-center gap-4 p-3 border border-gray-100 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="flex-shrink-0">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Icon className="h-4 w-4 text-blue-600" />
                    </div>
                  </div>
                  <div className="flex-1 text-right">
                    <p className="font-medium text-gray-900">
                      {getActivityText(activity)}
                    </p>
                    <div className="flex flex-row-reverse items-center gap-4 mt-1">
                      <p className="text-sm text-gray-500">
                        {formatActivityDate(activity.date)}
                      </p>
                      {activity.type === 'service_request' && activity.status && (
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          activity.status === 'completed' 
                            ? 'bg-green-100 text-green-800'
                            : activity.status === 'in_progress'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {getStatusText(activity.status)}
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
