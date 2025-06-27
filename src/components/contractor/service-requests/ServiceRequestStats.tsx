
import { Card } from '@/components/ui/card';
import { Clock, AlertCircle, CheckCircle, FileText } from 'lucide-react';

interface ServiceRequestStatsProps {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}

const ServiceRequestStats = ({ total, pending, in_progress, completed }: ServiceRequestStatsProps) => {
  const statsData = [
    {
      title: 'סה״כ בקשות',
      value: total,
      icon: FileText,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    },
    {
      title: 'בהמתנה',
      value: pending,
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    {
      title: 'בטיפול',
      value: in_progress,
      icon: AlertCircle,
      color: 'bg-orange-500',
      bgColor: 'bg-orange-50',
      borderColor: 'border-orange-200'
    },
    {
      title: 'הושלמו',
      value: completed,
      icon: CheckCircle,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <Card key={index} className={`p-6 ${stat.bgColor} ${stat.borderColor} border shadow-sm hover:shadow-md transition-all duration-200`}>
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`w-12 h-12 ${stat.color} rounded-xl flex items-center justify-center shadow-sm`}>
                <Icon className="h-6 w-6 text-white" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
};

export default ServiceRequestStats;
