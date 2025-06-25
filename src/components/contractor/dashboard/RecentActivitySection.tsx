
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Clock, MessageSquare } from 'lucide-react';
import { formatDate } from '@/lib/serviceRequestUtils';

interface ActivityItem {
  id: string;
  type: 'service_request' | 'announcement' | 'tenant_joined';
  title: string;
  description: string;
  time: string;
  status?: string;
  priority?: 'low' | 'medium' | 'high';
}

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
        return <Clock className="h-4 w-4 text-green-500" />;
      default:
        return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityBadge = (priority?: string) => {
    if (!priority) return null;
    
    const colors = {
      high: 'bg-red-100 text-red-700',
      medium: 'bg-yellow-100 text-yellow-700',
      low: 'bg-green-100 text-green-700'
    };

    const labels = {
      high: 'דחוף',
      medium: 'בינוני',
      low: 'רגיל'
    };

    return (
      <Badge className={`${colors[priority as keyof typeof colors]} text-xs`}>
        {labels[priority as keyof typeof labels]}
      </Badge>
    );
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-semibold text-right">פעילות אחרונה</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <Clock className="h-12 w-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">אין פעילות אחרונה</p>
          </div>
        ) : (
          <>
            {activities.slice(0, 6).map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-shrink-0 mt-1">
                  {getActivityIcon(activity.type)}
                </div>
                <div className="flex-1 min-w-0 text-right">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {getPriorityBadge(activity.priority)}
                    </div>
                    <h4 className="text-sm font-medium text-gray-900 truncate">
                      {activity.title}
                    </h4>
                  </div>
                  <p className="text-sm text-gray-600 mb-1">{activity.description}</p>
                  <p className="text-xs text-gray-400">{formatDate(activity.time)}</p>
                </div>
              </div>
            ))}
            <div className="pt-4 border-t">
              <Button variant="outline" className="w-full">
                צפה בכל הפעילות
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivitySection;
