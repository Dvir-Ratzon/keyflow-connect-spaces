
import { useTenantStats } from '@/hooks/useTenantStats';
import { Card, CardContent } from '@/components/ui/card';
import { Wrench, CheckCircle, Clock } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const TenantStatsCards = () => {
  const { data: stats, isLoading } = useTenantStats();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="p-6">
            <div className="flex items-center justify-center h-20">
              <Spinner />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: 'פניות פעילות',
      value: stats?.activeRequests || 0,
      icon: Clock,
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'bg-yellow-50',
      iconColor: 'text-yellow-600'
    },
    {
      title: 'פניות שהושלמו',
      value: stats?.completedRequests || 0,
      icon: CheckCircle,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'bg-green-50',
      iconColor: 'text-green-600'
    },
    {
      title: 'סה"כ פניות',
      value: stats?.totalRequests || 0,
      icon: Wrench,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      iconColor: 'text-blue-600'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
      {cards.map((card, index) => (
        <Card key={index} className="overflow-hidden hover:shadow-lg transition-shadow">
          <CardContent className="p-0">
            <div className={`bg-gradient-to-r ${card.color} p-4`}>
              <div className="flex flex-row-reverse items-center justify-between text-white">
                <div className="text-right">
                  <p className="text-white/80 text-sm">{card.title}</p>
                  <p className="text-2xl font-bold">{card.value}</p>
                </div>
                <div className={`${card.bgColor} p-3 rounded-lg bg-white/20`}>
                  <card.icon className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TenantStatsCards;
