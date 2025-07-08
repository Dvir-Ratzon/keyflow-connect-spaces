import { Card, CardContent } from '@/components/ui/card';
import { Clock, AlertCircle, CheckCircle, AlertTriangle } from 'lucide-react';

interface ServiceRequestStatsProps {
  pending: number;
  in_progress: number;
  completed: number;
  high_priority: number;
}

const ServiceRequestStats = ({ pending, in_progress, completed, high_priority }: ServiceRequestStatsProps) => {
  const statsData = [
    {
      title: 'בהמתנה',
      value: pending,
      icon: Clock,
      color: 'text-blue-700',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50'
    },
    {
      title: 'בטיפול',
      value: in_progress,
      icon: AlertCircle,
      color: 'text-orange-700',
      bgColor: 'bg-gradient-to-br from-orange-50 to-amber-50'
    },
    {
      title: 'בעדיפות גבוהה',
      value: high_priority,
      icon: AlertTriangle,
      color: 'text-orange-700',
      bgColor: 'bg-gradient-to-br from-orange-50 to-amber-50'
    },
    {
      title: 'הושלמו',
      value: completed,
      icon: CheckCircle,
      color: 'text-green-700',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200" style={{ background: stat.bgColor }}>
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="text-right">
                  <p className={`text-sm font-medium ${stat.color} mb-1`}>{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.color.replace('700', '900')}`}>{stat.value}</p>
                </div>
                <div className={stat.color}>
                  <Icon className="h-8 w-8" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};

export default ServiceRequestStats;
