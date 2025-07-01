
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertTriangle, Clock, MessageSquare, User, FileText, Activity, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate } from '@/lib/serviceRequestUtils';
import { useContractorActivity } from '@/hooks/useContractorActivity';
import { ActivityItem } from '@/hooks/useContractorActivity';
import { ActivityItemComponent } from './ActivityItem';
import { ActivityExpandedModal } from './ActivityExpandedModal';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface RecentActivitySectionProps {
  onMarkAsRead?: (id: string) => void;
}

const RecentActivitySection = ({ onMarkAsRead }: RecentActivitySectionProps) => {
  const { user } = useAuth();
  const { data: activities = [], isLoading, error } = useContractorActivity(user?.id);
  const [selectedActivity, setSelectedActivity] = useState<ActivityItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const navigate = useNavigate();
  const [page, setPage] = useState(0);
  const pageSize = 3;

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
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between">
          <CardTitle className="text-xl font-bold text-right text-gray-900 flex flex-row-reverse items-center gap-3 w-full">
            <span className="flex-1 text-right">פעילות אחרונה</span>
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
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between">
          <CardTitle className="text-xl font-bold text-right text-gray-900 flex flex-row-reverse items-center gap-3 w-full">
            <span className="flex-1 text-right">פעילות אחרונה</span>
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

  // Paginate activities, 3 per page
  const sortedActivities = activities
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  const totalPages = Math.ceil(sortedActivities.length / pageSize);
  const pagedActivities = sortedActivities.slice(page * pageSize, (page + 1) * pageSize);

  return (
    <>
      <Card className="h-full bg-white border border-gray-200 shadow-md rounded-xl p-6 transition hover:shadow-lg group">
        <CardHeader className="pb-4 border-b border-gray-100 flex flex-row-reverse items-center justify-between bg-white rounded-t-xl">
          <CardTitle className="text-2xl font-bold text-right text-gray-900 flex flex-row-reverse items-center gap-3 w-full">
            <span className="flex-1 text-right">פעילות אחרונה</span>
            <div className="bg-blue-100 p-2 rounded-xl">
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 sm:p-6 bg-gray-50 rounded-b-xl">
          {pagedActivities.length === 0 ? (
            <div className="text-center py-16" dir="rtl">
              <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                <Clock className="h-10 w-10 text-gray-400" />
              </div>
              <p className="text-gray-600 text-lg font-semibold mb-2">אין פעילות אחרונה</p>
              <p className="text-gray-400 text-sm">כאשר יהיו פעילויות חדשות, הן יופיעו כאן</p>
            </div>
          ) : (
            <>
              <div className="space-y-4">
                {pagedActivities.map((activity, index) => (
                  <div key={activity.id} className={`bg-white border border-gray-100 rounded-xl p-4 shadow-sm hover:shadow-md transition flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${index < pagedActivities.length - 1 ? 'mb-2' : ''}`}> 
                    <div className="flex items-center gap-3 mb-2 sm:mb-0">
                      <MessageSquare className="h-6 w-6 text-orange-500 flex-shrink-0" />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-lg text-gray-900">{activity.title || 'הודעה חדשה נשלחה'}</span>
                        </div>
                        {activity.description && <div className="text-sm text-gray-700 mt-1">{activity.description}</div>}
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <Clock className="h-4 w-4" />
                      <span>{formatDate(activity.created_at)}</span>
                    </div>
                  </div>
                ))}
              </div>
              {totalPages > 1 && (
                <div className="flex justify-center items-center gap-2 mt-4">
                  <button
                    className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50"
                    onClick={() => setPage((p) => Math.max(0, p - 1))}
                    disabled={page === 0}
                    aria-label="הקודם"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <span className="text-xs text-gray-500">{page + 1} / {totalPages}</span>
                  <button
                    className="p-2 rounded-full hover:bg-gray-100 disabled:opacity-50"
                    onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                    disabled={page === totalPages - 1}
                    aria-label="הבא"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                </div>
              )}
            </>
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
