
import React, { useState } from 'react';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useActivityLog } from '@/hooks/useActivityLog';
import ActivityLogTable from './ActivityLogTable';
import { Search, Filter, RefreshCw, Activity } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const ActivityLogPage = () => {
  const { profile } = useAuth();
  const [actionFilter, setActionFilter] = useState('all');
  const [entityTypeFilter, setEntityTypeFilter] = useState('all');
  const [limitFilter, setLimitFilter] = useState(50);

  const filters = {
    action: actionFilter !== 'all' ? actionFilter : undefined,
    entity_type: entityTypeFilter !== 'all' ? entityTypeFilter : undefined,
    limit: limitFilter,
  };

  const { data: activities = [], isLoading, refetch } = useActivityLog(filters);

  const handleRefresh = () => {
    refetch();
  };

  const handleResetFilters = () => {
    setActionFilter('all');
    setEntityTypeFilter('all');
    setLimitFilter(50);
  };

  // Show different content based on user role
  const isContractor = profile?.role === 'contractor';
  const isAdmin = profile?.role === 'admin';

  return (
    <Layout title="יומן פעילות">
      <div className="container max-w-7xl mx-auto p-4" dir="rtl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-right flex items-center gap-2">
            <Activity className="h-6 w-6" />
            יומן פעילות
          </h1>
          <p className="text-gray-600 text-right mt-2">
            {isAdmin 
              ? 'צפה בכל הפעילות במערכת'
              : isContractor 
                ? 'צפה בפעילות בפרויקטים שלך'
                : 'צפה בפעילות האישית שלך'
            }
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{activities.length}</div>
              <div className="text-sm text-gray-600">סה״כ פעולות</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">
                {activities.filter(a => a.action.includes('created')).length}
              </div>
              <div className="text-sm text-gray-600">פעולות יצירה</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-600">
                {activities.filter(a => a.action.includes('updated')).length}
              </div>
              <div className="text-sm text-gray-600">פעולות עדכון</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-right flex items-center gap-2">
              <Filter className="h-5 w-5" />
              סינון וחיפוש
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Select value={actionFilter} onValueChange={setActionFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="סוג פעולה" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל הפעולות</SelectItem>
                  <SelectItem value="service_request_created">פנייה נוצרה</SelectItem>
                  <SelectItem value="service_request_status_updated">סטטוס פנייה עודכן</SelectItem>
                  <SelectItem value="response_created">תגובה נוספה</SelectItem>
                  <SelectItem value="announcement_created">הודעה נוצרה</SelectItem>
                  <SelectItem value="user_login">התחברות</SelectItem>
                  <SelectItem value="user_logout">התנתקות</SelectItem>
                </SelectContent>
              </Select>

              <Select value={entityTypeFilter} onValueChange={setEntityTypeFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="סוג ישות" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל הישויות</SelectItem>
                  <SelectItem value="service_request">פנייות</SelectItem>
                  <SelectItem value="service_request_response">תגובות</SelectItem>
                  <SelectItem value="announcement">הודעות</SelectItem>
                  <SelectItem value="project">פרויקטים</SelectItem>
                  <SelectItem value="user">משתמשים</SelectItem>
                </SelectContent>
              </Select>

              <Select value={limitFilter.toString()} onValueChange={(value) => setLimitFilter(Number(value))}>
                <SelectTrigger>
                  <SelectValue placeholder="מספר רשומות" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="25">25 רשומות</SelectItem>
                  <SelectItem value="50">50 רשומות</SelectItem>
                  <SelectItem value="100">100 רשומות</SelectItem>
                  <SelectItem value="200">200 רשומות</SelectItem>
                </SelectContent>
              </Select>

              <div className="flex gap-2">
                <Button onClick={handleRefresh} variant="outline" className="flex-1">
                  <RefreshCw className="h-4 w-4 ml-2" />
                  רענן
                </Button>
                <Button onClick={handleResetFilters} variant="outline" className="flex-1">
                  איפוס סינונים
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Activity Log Table */}
        <ActivityLogTable activities={activities} isLoading={isLoading} />
      </div>
    </Layout>
  );
};

export default ActivityLogPage;
