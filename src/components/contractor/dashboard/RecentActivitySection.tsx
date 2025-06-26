
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, MessageSquare, User, FileText, Activity } from 'lucide-react';
import { formatDate } from '@/lib/serviceRequestUtils';
import { ActivityItem } from '@/hooks/useContractorActivity';
import { ActivityItemComponent } from './ActivityItem';
import { ActivityExpandedModal } from './ActivityExpandedModal';
import { useNavigate } from 'react-router-dom';

interface RecentActivitySectionProps {
  activities: ActivityItem[];
  isLoading?: boolean;
  error?: string;
  onMarkAsRead?: (id: string) => void;
}

const RecentActivitySection = ({ activities, isLoading, error, onMarkAsRead }: RecentActivitySectionProps) => {
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleActivityClick = (activity: ActivityItem) => {
    setSelectedActivity(activity);
    setIsModalOpen(true);
    if (onMarkAsRead && !activity.is_viewed) {
      onMarkAsRead(activity.id);
    }
  };

  const handleNavigateToEntity = (activity: ActivityItem) => {
    if (!activity.related_entity_id) return;

    switch (activity.related_entity_type) {
      case 'service_request':
        navigate('/contractor/service-requests');
        break;
      case 'document':
        navigate('/contractor/tenants');
        break;
      case 'announcement':
        navigate('/contractor/announcements');
        break;
    }
    setIsModalOpen(false);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedActivity(null);
  };

  // Loading state
  if (isLoading) {
    return (
      <Card className="h-full shadow-sm border-gray-200" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between">
          <CardTitle className="text-xl font-semibold text-right text-gray-900 flex flex-row-reverse items-center gap-2">
            <span>פעילות אחרונה</span>
            <Clock className="h-5 w-5 text-blue-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex flex-row-reverse items-start gap-3">
                  <div className="w-10 h-10 bg-gray-200 rounded-lg flex-shrink-0"></div>
                  <div className="flex-1 text-right space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/4"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Error state
  if (error) {
    return (
      <Card className="h-full shadow-sm border-gray-200" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between">
          <CardTitle className="text-xl font-semibold text-right text-gray-900 flex flex-row-reverse items-center gap-2">
            <span>פעילות אחרונה</span>
            <Clock className="h-5 w-5 text-blue-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="text-center py-12">
            <div className="bg-red-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <AlertTriangle className="h-8 w-8 text-red-400" />
            </div>
            <p className="text-red-600 text-lg font-medium mb-2">שגיאה בטעינת הפעילות</p>
            <p className="text-gray-400 text-sm">אנא נסה לרענן את הדף</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show only the last 4 activities, sorted by most recent
  const recentActivities = activities
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    .slice(0, 4);

  return (
    <>
      <Card className="h-full shadow-sm border-gray-200" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between">
          <CardTitle className="text-xl font-semibold text-right text-gray-900 flex flex-row-reverse items-center gap-2">
            <span>פעילות אחרונה</span>
            <Activity className="h-5 w-5 text-blue-600" />
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recentActivities.length === 0 ? (
            <div className="text-center py-12" dir="rtl">
              <div className="bg-gray-50 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Clock className="h-8 w-8 text-gray-300" />
              </div>
              <p className="text-gray-500 text-lg font-medium mb-2">אין פעילות אחרונה</p>
              <p className="text-gray-400 text-sm">כאשר יהיו פעילויות חדשות, הן יופיעו כאן</p>
            </div>
          ) : (
            <div className="p-4 space-y-3">
              {recentActivities.map((activity) => (
                <ActivityItemComponent
                  key={activity.id}
                  activity={activity}
                  onClick={handleActivityClick}
                />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <ActivityExpandedModal
        activity={selectedActivity}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onNavigateToEntity={handleNavigateToEntity}
      />
    </>
  );
};

export default RecentActivitySection;
