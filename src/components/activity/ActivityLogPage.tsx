
import { useState } from 'react';
import { useActivityLog, getActionDisplayName, getEntityTypeDisplayName } from '@/hooks/useActivityLog';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { ArrowRight, Calendar, User, Building2 } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { he } from 'date-fns/locale';

const ActivityLogPage = () => {
  const { profile } = useAuth();
  const [filters, setFilters] = useState<{
    action?: string;
    entity_type?: string;
    limit?: number;
  }>({
    limit: 50
  });

  const { data: activities = [], isLoading, error } = useActivityLog(filters);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({
      ...prev,
      [key]: value === 'all' ? undefined : value
    }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <LoadingOverlay isLoading={true} message="טוען פעילות...">
          <div className="max-w-4xl mx-auto">
            <div className="h-96 bg-white rounded-lg"></div>
          </div>
        </LoadingOverlay>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="max-w-4xl mx-auto">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center text-red-600">
                <p>שגיאה בטעינת הפעילות</p>
                <p className="text-sm text-gray-500 mt-2">{error.message}</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">יומן פעילות</h1>
            <p className="text-gray-600">צפייה בפעילות המערכת האחרונה</p>
          </div>
          
          <Button
            onClick={() => window.history.back()}
            variant="outline"
            className="w-fit"
          >
            <ArrowRight className="h-4 w-4 ml-2" />
            חזור
          </Button>
        </div>

        {/* Filters */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">סינון פעילות</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  סוג פעולה
                </label>
                <Select onValueChange={(value) => handleFilterChange('action', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="כל הפעולות" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הפעולות</SelectItem>
                    <SelectItem value="service_request_created">פנייה נוצרה</SelectItem>
                    <SelectItem value="service_request_status_updated">סטטוס פנייה עודכן</SelectItem>
                    <SelectItem value="response_created">תגובה נוספה</SelectItem>
                    <SelectItem value="announcement_created">הודעה נוצרה</SelectItem>
                    <SelectItem value="user_login">התחברות</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  סוג ישות
                </label>
                <Select onValueChange={(value) => handleFilterChange('entity_type', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="כל הישויות" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">כל הישויות</SelectItem>
                    <SelectItem value="service_request">פנייות שירות</SelectItem>
                    <SelectItem value="announcement">הודעות</SelectItem>
                    <SelectItem value="project">פרויקטים</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  מספר תוצאות
                </label>
                <Select onValueChange={(value) => handleFilterChange('limit', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="50" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="25">25</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                    <SelectItem value="100">100</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity List */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">פעילות אחרונה</CardTitle>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>אין פעילות להצגה</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="secondary">
                          {getActionDisplayName(activity.action)}
                        </Badge>
                        {activity.entity_type && (
                          <Badge variant="outline">
                            {getEntityTypeDisplayName(activity.entity_type)}
                          </Badge>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                        <User className="h-4 w-4" />
                        <span>{activity.profiles?.full_name || activity.profiles?.email || 'משתמש'}</span>
                      </div>
                      
                      {activity.projects && (
                        <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
                          <Building2 className="h-4 w-4" />
                          <span>{activity.projects.name}</span>
                        </div>
                      )}

                      {activity.details && Object.keys(activity.details).length > 0 && (
                        <div className="text-sm text-gray-500 mt-2">
                          <pre className="whitespace-pre-wrap">
                            {JSON.stringify(activity.details, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>

                    <div className="text-left text-sm text-gray-500">
                      {formatDistanceToNow(new Date(activity.created_at), {
                        addSuffix: true,
                        locale: he
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ActivityLogPage;
