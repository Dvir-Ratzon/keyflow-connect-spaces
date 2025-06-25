
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, MessageSquare, User, FileText } from 'lucide-react';
import { formatDate } from '@/lib/serviceRequestUtils';
import { ActivityItem } from '@/hooks/useContractorActivity';

interface RecentActivitySectionProps {
  activities: ActivityItem[];
}

const RecentActivitySection = ({ activities }: RecentActivitySectionProps) => {
  const getActivityIcon = (type: ActivityItem['type']) => {
    switch (type) {
      case 'service_request':
        return <AlertTriangle className="h-4 w-4 text-orange-500" />;
      case 'announcement':
        return <MessageSquare className="h-4 w-4 text-blue-500" />;
      case 'tenant_joined':
        return <User className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityBadge = (priority?: string) => {
    if (!priority) return null;
    
    const colors = {
      high: 'bg-red-100 text-red-700 border-red-200',
      medium: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      low: 'bg-green-100 text-green-700 border-green-200'
    };

    const labels = {
      high: 'דחוף',
      medium: 'בינוני',
      low: 'רגיל'
    };

    return (
      <Badge variant="outline" className={`${colors[priority as keyof typeof colors]} text-xs font-medium`}>
        {labels[priority as keyof typeof labels]}
      </Badge>
    );
  };

  const getStatusBadge = (status?: string) => {
    if (!status) return null;
    
    const colors = {
      pending: 'bg-orange-100 text-orange-700 border-orange-200',
      in_progress: 'bg-blue-100 text-blue-700 border-blue-200',
      completed: 'bg-green-100 text-green-700 border-green-200',
      cancelled: 'bg-red-100 text-red-700 border-red-200'
    };

    const labels = {
      pending: 'ממתין',
      in_progress: 'בטיפול',
      completed: 'הושלם',
      cancelled: 'בוטל'
    };

    return (
      <Badge variant="outline" className={`${colors[status as keyof typeof colors]} text-xs font-medium`}>
        {labels[status as keyof typeof labels]}
      </Badge>
    );
  };

  // Show only the last 4 activities, sorted by most recent
  const recentActivities = activities
    .sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime())
    .slice(0, 4);

  return (
    <Card className="h-full shadow-sm border-gray-200">
      <CardHeader className="pb-4 border-b border-gray-100">
        <CardTitle className="text-xl font-semibold text-right text-gray-900 flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" />
          פעילות אחרונה
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        {recentActivities.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-gray-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Clock className="h-8 w-8 text-gray-300" />
            </div>
            <p className="text-gray-500 text-lg font-medium mb-2">אין פעילות אחרונה</p>
            <p className="text-gray-400 text-sm">כאשר יהיו פעילויות חדשות, הן יופיעו כאן</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentActivities.map((activity) => (
              <div 
                key={activity.id} 
                className="p-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1 p-2 bg-gray-50 rounded-lg">
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0 text-right">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getPriorityBadge(activity.priority)}
                        {getStatusBadge(activity.status)}
                      </div>
                      <h4 className="text-sm font-semibold text-gray-900 truncate">
                        {activity.title}
                      </h4>
                    </div>
                    <p className="text-sm text-gray-600 mb-2 line-clamp-2">{activity.description}</p>
                    <p className="text-xs text-gray-400 font-medium">{formatDate(activity.time)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivitySection;
