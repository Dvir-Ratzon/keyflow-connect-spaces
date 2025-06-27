
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, MessageSquare, User, FileText, Activity, ArrowRight } from 'lucide-react';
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
      <Card className="h-full shadow-sm border-0 hover:shadow-lg transition-shadow duration-300 bg-white" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100">
          <CardTitle className="text-xl font-bold text-right text-gray-900 flex flex-row-reverse items-center gap-3">
            <span>פעילות אחרונה</span>
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-2 rounded-xl">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="flex flex-row-reverse items-start gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-gray-200 to-gray-300 rounded-xl flex-shrink-0"></div>
                  <div className="flex-1 text-right space-y-3">
                    <div className="h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-3/4"></div>
                    <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/2"></div>
                    <div className="h-3 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-1/4"></div>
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
      <Card className="h-full shadow-sm border-0 bg-white" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100">
          <CardTitle className="text-xl font-bold text-right text-gray-900 flex flex-row-reverse items-center gap-3">
            <span>פעילות אחרונה</span>
            <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-2 rounded-xl">
              <Activity className="h-5 w-5 text-blue-600" />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="text-center py-16">
            <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center">
              <AlertTriangle className="h-10 w-10 text-red-500" />
            </div>
            <p className="text-red-600 text-lg font-semibold mb-2">שגיאה בטעינת הפעילות</p>
            <p className="text-gray-500 text-sm">אנא נסה לרענן את הדף</p>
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
      <Card className="h-full shadow-sm border-0 hover:shadow-lg transition-all duration-300 bg-white group" dir="rtl">
        <CardHeader className="pb-4 border-b border-gray-100">
          <CardTitle className="text-xl font-bold text-right text-gray-900 flex flex-row-reverse items-center justify-between">
            <div className="flex flex-row-reverse items-center gap-3">
              <span>פעילות אחרונה</span>
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 p-2 rounded-xl group-hover:from-blue-200 group-hover:to-blue-300 transition-all duration-200">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
            </div>
            {recentActivities.length > 0 && (
              <button 
                onClick={() => navigate('/contractor/activity-log')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1 transition-colors duration-200"
              >
                <ArrowRight className="h-4 w-4" />
                <span>צפה בהכל</span>
              </button>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {recentActivities.length === 0 ? (
            <div className="text-center py-16" dir="rtl">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Clock className="h-10 w-10 text-gray-400" />
              </div>
              <p className="text-gray-600 text-lg font-semibold mb-2">אין פעילות אחרונה</p>
              <p className="text-gray-400 text-sm">כאשר יהיו פעילויות חדשות, הן יופיעו כאן</p>
            </div>
          ) : (
            <div className="p-6 space-y-4">
              {recentActivities.map((activity, index) => (
                <div key={activity.id} className={`${index < recentActivities.length - 1 ? 'border-b border-gray-100 pb-4' : ''}`}>
                  <ActivityItemComponent
                    activity={activity}
                    onClick={handleActivityClick}
                  />
                </div>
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
