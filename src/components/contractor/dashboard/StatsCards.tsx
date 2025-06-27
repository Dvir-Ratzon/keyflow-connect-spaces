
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
      color: 'text-purple-700',
      bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50'
    },
    {
      title: 'בקשות שהושלמו',
      value: stats.completedRequestsCount,
      icon: <CheckCircle className="h-8 w-8" />,
      color: 'text-green-700',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50'
    },
    {
      title: 'בקשות ממתינות',
      value: stats.pendingRequestsCount,
      icon: <Clock className="h-8 w-8" />,
      color: 'text-blue-700',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50'
    },
    {
      title: 'בעדיפות גבוהה',
      value: stats.highPriorityRequestsCount,
      icon: <AlertTriangle className="h-8 w-8" />,
      color: 'text-red-700',
      bgColor: 'bg-gradient-to-br from-red-50 to-pink-50'
    }
  ];

  return (
    <>
      {cards.map((card, index) => (
        <Card key={index} className="border-0 shadow-md hover:shadow-lg transition-shadow duration-200" style={{ background: card.bgColor }}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className={`text-sm font-medium ${card.color} mb-1`}>{card.title}</p>
                <p className={`text-2xl font-bold ${card.color.replace('700', '900')}`}>{card.value.toLocaleString()}</p>
              </div>
              <div className={card.color}>
                {card.icon}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default StatsCards;
