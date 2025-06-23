
// Component for displaying key metrics cards on contractor dashboard
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, Wrench, Bell, AlertTriangle } from 'lucide-react';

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
      icon: <Building2 className="h-6 w-6" />,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'קריאות פתוחות',
      value: data.openRequests,
      icon: <Wrench className="h-6 w-6" />,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'קריאות דחופות',
      value: data.urgentRequests,
      icon: <AlertTriangle className="h-6 w-6" />,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'דיירים מחוברים',
      value: data.connectedTenants,
      icon: <Users className="h-6 w-6" />,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'הודעות חדשות',
      value: data.unreadAnnouncements,
      icon: <Bell className="h-6 w-6" />,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
        {[...Array(5)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded w-20"></div>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="h-8 bg-gray-200 rounded w-12"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 md:gap-6">
      {metrics.map((metric, index) => (
        <Card key={index} className="hover:shadow-lg transition-all duration-200 border-0 shadow-sm">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div className={`p-2 rounded-lg ${metric.bgColor}`}>
                <div className={metric.color}>
                  {metric.icon}
                </div>
              </div>
            </div>
            <CardTitle className="text-sm font-medium text-gray-600 leading-tight">
              {metric.title}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className={`text-2xl font-bold ${metric.color}`}>
              {metric.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default MetricsCards;
