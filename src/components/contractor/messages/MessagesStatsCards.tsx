import { Card, CardContent } from '@/components/ui/card';
import { MessageCircle, Calendar, Building2 } from 'lucide-react';

interface MessagesStatsCardsProps {
  stats: {
    total: number;
    thisMonth: number;
    projects: number;
    avgPerProject: number;
  };
}

const MessagesStatsCards = ({ stats }: MessagesStatsCardsProps) => {
  const cards = [
    {
      title: 'סה״כ הודעות',
      value: stats.total,
      icon: <MessageCircle className="h-8 w-8" />,
      color: 'text-blue-700',
      bgColor: 'bg-gradient-to-br from-blue-50 to-cyan-50'
    },
    {
      title: 'החודש',
      value: stats.thisMonth,
      icon: <Calendar className="h-8 w-8" />,
      color: 'text-green-700',
      bgColor: 'bg-gradient-to-br from-green-50 to-emerald-50'
    },
    {
      title: 'פרויקטים פעילים',
      value: stats.projects,
      icon: <Building2 className="h-8 w-8" />,
      color: 'text-purple-700',
      bgColor: 'bg-gradient-to-br from-purple-50 to-violet-50'
    },
    {
      title: 'ממוצע להודעה לפרויקט',
      value: stats.avgPerProject,
      icon: <MessageCircle className="h-8 w-8" />,
      color: 'text-orange-700',
      bgColor: 'bg-gradient-to-br from-orange-50 to-yellow-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card, index) => (
        <Card key={index} className={`border-0 shadow-md hover:shadow-lg transition-shadow duration-200 ${card.bgColor}`}>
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
    </div>
  );
};

export default MessagesStatsCards;
