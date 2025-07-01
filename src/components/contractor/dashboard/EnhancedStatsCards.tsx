
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useContractorDashboardStats } from '@/hooks/useContractorDashboardStats';
import { useContractorPerformanceMetrics } from '@/hooks/useContractorPerformanceMetrics';
import { Building2, Users, FileText, MessageSquare, TrendingUp, Clock, Star } from 'lucide-react';

interface EnhancedStatsCardsProps {
  contractorId?: string;
}

const EnhancedStatsCards: React.FC<EnhancedStatsCardsProps> = ({ contractorId }) => {
  const { data: stats, isLoading: statsLoading } = useContractorDashboardStats(contractorId);
  const { data: metrics, isLoading: metricsLoading } = useContractorPerformanceMetrics(contractorId);

  if (statsLoading || metricsLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
        {Array.from({ length: 7 }).map((_, index) => (
          <Card key={index} className="shadow-sm">
            <CardHeader className="pb-2">
              <Skeleton className="h-4 w-24" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const cardData = [
    {
      title: 'פרויקטים פעילים',
      value: metrics?.active_projects || 0,
      total: stats?.total_projects || 0,
      icon: Building2,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
    },
    {
      title: 'דיירים',
      value: stats?.total_tenants || 0,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
    },
    {
      title: 'פניות שירות',
      value: stats?.total_service_requests || 0,
      completed: stats?.completed_requests || 0,
      icon: FileText,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50',
    },
    {
      title: 'הודעות',
      value: stats?.total_announcements || 0,
      icon: MessageSquare,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
    },
    {
      title: 'אחוז השלמה',
      value: `${(stats?.completed_requests && stats?.total_service_requests) 
        ? Math.round((stats.completed_requests / stats.total_service_requests) * 100) 
        : 0}%`,
      icon: TrendingUp,
      color: 'text-teal-600',
      bgColor: 'bg-teal-50',
    },
    {
      title: 'זמן תגובה ממוצע',
      value: `${metrics?.avg_response_time_hours ? Math.round(metrics.avg_response_time_hours) : 0}`,
      suffix: 'שעות',
      icon: Clock,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
    },
    {
      title: 'שביעות רצון',
      value: metrics?.tenant_satisfaction ? metrics.tenant_satisfaction.toFixed(1) : '0.0',
      suffix: '/5',
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4" dir="rtl">
      {cardData.map((card, index) => (
        <Card key={index} className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600 flex items-center gap-2">
              <div className={`p-2 rounded-lg ${card.bgColor}`}>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </div>
              {card.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900 mb-1">
              {card.value}{card.suffix && <span className="text-sm text-gray-500 mr-1">{card.suffix}</span>}
            </div>
            {card.total && (
              <p className="text-xs text-gray-500">
                מתוך {card.total} בסך הכל
              </p>
            )}
            {card.completed && (
              <p className="text-xs text-gray-500">
                {card.completed} הושלמו
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default EnhancedStatsCards;
