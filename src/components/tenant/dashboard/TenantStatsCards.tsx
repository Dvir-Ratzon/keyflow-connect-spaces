import { useTenantStats } from '@/hooks/useTenantStats';
import { Card, CardContent } from '@/components/ui/card';
import { Clock, CheckCircle, Wrench } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

const TenantStatsCards = () => {
  const { data: stats, isLoading } = useTenantStats();

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <Spinner />
      </div>
    );
  }

  const cards = [
    {
      title: 'פניות פעילות',
      value: stats?.activeRequests || 0,
      icon: Clock,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'פניות שהושלמו',
      value: stats?.completedRequests || 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'סה"כ פניות',
      value: stats?.totalRequests || 0,
      icon: Wrench,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4" dir="rtl">
      {cards.map((card, index) => (
        <Card key={index} className="border-0 shadow-sm hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex flex-row-reverse items-center justify-between">
              <div className="text-right order-1">
                <p className="text-sm text-gray-600 mb-1">{card.title}</p>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
              <div className={`${card.bgColor} p-3 rounded-lg order-2 ml-3`}>
                <card.icon className={`h-6 w-6 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default TenantStatsCards;
