
import { Card, CardContent } from '@/components/ui/card';
import { Users, CheckCircle, Clock, AlertTriangle } from 'lucide-react';

interface StatsCardsProps {
  stats: {
    activeTenantsCount: number;
    completedRequestsCount: number;
    pendingRequestsCount: number;
    highPriorityRequestsCount: number;
  };
}

const StatsCards = ({ stats }: StatsCardsProps) => {
  const cards = [
    {
      title: 'דיירים פעילים',
      value: stats.activeTenantsCount,
      icon: <Users className="h-8 w-8" />,
      bgColor: 'bg-purple-100',
      iconColor: 'text-purple-600'
    },
    {
      title: 'בקשות שהושלמו',
      value: stats.completedRequestsCount,
      icon: <CheckCircle className="h-8 w-8" />,
      bgColor: 'bg-green-100',
      iconColor: 'text-green-600'
    },
    {
      title: 'בקשות ממתינות',
      value: stats.pendingRequestsCount,
      icon: <Clock className="h-8 w-8" />,
      bgColor: 'bg-yellow-100',
      iconColor: 'text-yellow-600'
    },
    {
      title: 'בקשות בעדיפות גבוהה',
      value: stats.highPriorityRequestsCount,
      icon: <AlertTriangle className="h-8 w-8" />,
      bgColor: 'bg-red-100',
      iconColor: 'text-red-600'
    }
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" dir="rtl">
      {cards.map((card, index) => (
        <Card key={index} className="border-0 shadow-sm hover:shadow-lg transition-shadow duration-200" dir="rtl">
          <CardContent className="p-6">
            <div className="flex items-center justify-between" dir="rtl">
              <div className={`${card.bgColor} ${card.iconColor} p-3 rounded-xl`}>
                {card.icon}
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {card.value}
                </div>
                <div className="text-sm text-gray-500">
                  {card.title}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default StatsCards;
