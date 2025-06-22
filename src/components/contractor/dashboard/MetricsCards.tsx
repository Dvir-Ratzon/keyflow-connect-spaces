
// Component for displaying key metrics cards on contractor dashboard
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Building2, Users, Wrench, Bell } from 'lucide-react';

interface MetricsData {
  activeProjects: number;
  openRequests: number;
  urgentRequests: number;
  connectedTenants: number;
  unreadAnnouncements: number;
}

interface MetricsCardsProps {
  data: MetricsData;
  isLoading?: boolean;
}

const MetricsCards = ({ data, isLoading }: MetricsCardsProps) => {
  const metrics = [
    {
      title: 'פרויקטים פעילים',
      value: data.activeProjects,
      icon: <Building2 className="h-5 w-5" />,
      badge: 'ירוק',
      badgeVariant: 'default' as const,
      color: 'text-green-600'
    },
    {
      title: 'קריאות פתוחות',
      value: data.openRequests,
      icon: <Wrench className="h-5 w-5" />,
      badge: 'כתום',
      badgeVariant: 'secondary' as const,
      color: 'text-orange-600'
    },
    {
      title: 'קריאות דחופות',
      value: data.urgentRequests,
      icon: <Wrench className="h-5 w-5" />,
      badge: 'אדום',
      badgeVariant: 'destructive' as const,
      color: 'text-red-600'
    },
    {
      title: 'דיירים מחוברים',
      value: data.connectedTenants,
      icon: <Users className="h-5 w-5" />,
      badge: 'סגול',
      badgeVariant: 'outline' as const,
      color: 'text-purple-600'
    },
    {
      title: 'הודעות לא נקראו',
      value: data.unreadAnnouncements,
      icon: <Bell className="h-5 w-5" />,
      badge: 'כחול',
      badgeVariant: 'secondary' as const,
      color: 'text-blue-600'
    }
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-3">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-12"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-gray-600">
              {metric.title}
            </CardTitle>
            <div className={metric.color}>
              {metric.icon}
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className={`text-2xl font-bold ${metric.color}`}>
                {metric.value}
              </div>
              <Badge variant={metric.badgeVariant} className="text-xs">
                {metric.badge}
              </Badge>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MetricsCards;
