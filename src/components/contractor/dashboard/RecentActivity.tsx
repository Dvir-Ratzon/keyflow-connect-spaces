
// Recent activity component for contractor dashboard
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, Wrench, Bell, Building2 } from 'lucide-react';

interface ActivityItem {
  id: string;
  type: 'service_request' | 'announcement' | 'project';
  title: string;
  description: string;
  time: string;
  status?: string;
}

interface RecentActivityProps {
  isLoading?: boolean;
}

const RecentActivity = ({ isLoading }: RecentActivityProps) => {
  // Mock data for now - in real implementation this would come from props
  const activities: ActivityItem[] = [
    {
      id: '1',
      type: 'service_request',
      title: 'קריאת שירות חדשה',
      description: 'בעיה בצנרת - דירה 12',
      time: 'לפני 10 דקות',
      status: 'דחוף'
    },
    {
      id: '2',
      type: 'announcement',
      title: 'הודעה נשלחה',
      description: 'עדכון על עבודות תחזוקה',
      time: 'לפני שעה',
    },
    {
      id: '3',
      type: 'project',
      title: 'דייר חדש הצטרף',
      description: 'פרויקט רחוב הרצל 15',
      time: 'לפני 3 שעות',
    }
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'service_request':
        return <Wrench className="h-4 w-4 text-blue-600" />;
      case 'announcement':
        return <Bell className="h-4 w-4 text-orange-600" />;
      case 'project':
        return <Building2 className="h-4 w-4 text-green-600" />;
      default:
        return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <Card className="h-full">
        <CardHeader>
          <div className="h-6 bg-gray-200 rounded w-32 animate-pulse"></div>
        </CardHeader>
        <CardContent className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4"></div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle className="text-lg font-semibold text-right flex items-center gap-2">
          <Clock className="h-5 w-5 text-gray-600" />
          עדכונים אחרונים
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activities.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>אין עדכונים חדשים</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="mt-1">
                  {getIcon(activity.type)}
                </div>
                <div className="flex-1 text-right">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{activity.time}</span>
                    <h4 className="font-medium text-gray-900 text-sm">{activity.title}</h4>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{activity.description}</p>
                  {activity.status && (
                    <span className="inline-block mt-2 px-2 py-1 bg-red-100 text-red-700 text-xs rounded-full">
                      {activity.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentActivity;
