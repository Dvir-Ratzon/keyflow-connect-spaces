
import { Card, CardContent } from '@/components/ui/card';
import { Users, CheckCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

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
      icon: <Users className="h-6 w-6" />,
      bgGradient: 'bg-gradient-to-br from-purple-500 to-purple-600',
      bgLight: 'bg-gradient-to-br from-purple-50 to-purple-100',
      iconColor: 'text-purple-600',
      change: '+12%',
      changeType: 'positive' as const
    },
    {
      title: 'בקשות שהושלמו',
      value: stats.completedRequestsCount,
      icon: <CheckCircle className="h-6 w-6" />,
      bgGradient: 'bg-gradient-to-br from-green-500 to-green-600',
      bgLight: 'bg-gradient-to-br from-green-50 to-green-100',
      iconColor: 'text-green-600',
      change: '+8%',
      changeType: 'positive' as const
    },
    {
      title: 'בקשות ממתינות',
      value: stats.pendingRequestsCount,
      icon: <Clock className="h-6 w-6" />,
      bgGradient: 'bg-gradient-to-br from-yellow-500 to-orange-500',
      bgLight: 'bg-gradient-to-br from-yellow-50 to-orange-100',
      iconColor: 'text-orange-600',
      change: '-3%',
      changeType: 'negative' as const
    },
    {
      title: 'בעדיפות גבוהה',
      value: stats.highPriorityRequestsCount,
      icon: <AlertTriangle className="h-6 w-6" />,
      bgGradient: 'bg-gradient-to-br from-red-500 to-red-600',
      bgLight: 'bg-gradient-to-br from-red-50 to-red-100',
      iconColor: 'text-red-600',
      change: '+5%',
      changeType: 'positive' as const
    }
  ];

  return (
    <>
      {cards.map((card, index) => (
        <Card key={index} className="group border-0 shadow-sm hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 bg-white overflow-hidden">
          <CardContent className="p-6 relative">
            {/* Background decoration */}
            <div className={`absolute top-0 left-0 w-full h-1 ${card.bgGradient}`}></div>
            
            <div className="flex items-center justify-between mb-4">
              <div className="text-right flex-1">
                <div className="text-2xl font-bold text-gray-900 mb-1 group-hover:text-gray-800 transition-colors">
                  {card.value.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600 font-medium">
                  {card.title}
                </div>
              </div>
              <div className={`${card.bgLight} p-3 rounded-xl group-hover:scale-110 transition-transform duration-200`}>
                <div className={card.iconColor}>
                  {card.icon}
                </div>
              </div>
            </div>

            {/* Trend indicator */}
            <div className="flex items-center justify-between">
              <div className={`flex items-center gap-1 text-xs font-medium ${
                card.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
              }`}>
                <TrendingUp className={`h-3 w-3 ${card.changeType === 'negative' ? 'rotate-180' : ''}`} />
                <span>{card.change}</span>
              </div>
              <div className="text-xs text-gray-400">מהחודש הקודם</div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
};

export default StatsCards;
