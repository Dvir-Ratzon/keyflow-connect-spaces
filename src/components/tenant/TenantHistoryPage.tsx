
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Calendar, Filter, FileText } from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  created_at: string;
  completed_at: string | null;
  image_url: string | null;
  response_count: number;
  last_response_at: string | null;
  project: {
    name: string;
    address: string;
  };
  service_categories: {
    name: string;
    icon: string;
    color: string;
  } | null;
}

const TenantHistoryPage = () => {
  const { profile } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const { data: serviceRequests = [], isLoading } = useQuery({
    queryKey: ['tenant-service-requests-history', profile?.id, searchTerm, statusFilter, priorityFilter],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!profile?.id) return [];

      let query = supabase
        .from('service_requests')
        .select(`
          *,
          project:project_id (
            name,
            address
          ),
          service_categories!category_id (
            name,
            icon,
            color
          )
        `)
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      // Apply filters with proper type checking
      if (statusFilter !== 'all') {
        const validStatuses = ['pending', 'in_progress', 'completed', 'cancelled'];
        if (validStatuses.includes(statusFilter)) {
          query = query.eq('status', statusFilter as 'pending' | 'in_progress' | 'completed' | 'cancelled');
        }
      }

      if (priorityFilter !== 'all') {
        const validPriorities = ['low', 'medium', 'high', 'urgent'];
        if (validPriorities.includes(priorityFilter)) {
          query = query.eq('priority', priorityFilter as 'low' | 'medium' | 'high' | 'urgent');
        }
      }

      const { data, error } = await query;

      if (error) {
        console.error('Error fetching service requests:', error);
        throw error;
      }

      // Apply search filter in memory (since we need to search in title and description)
      let filteredData = data || [];
      if (searchTerm) {
        const searchLower = searchTerm.toLowerCase();
        filteredData = filteredData.filter(request =>
          request.title.toLowerCase().includes(searchLower) ||
          request.description.toLowerCase().includes(searchLower)
        );
      }

      return filteredData;
    },
    enabled: !!profile?.id,
  });

  const stats = {
    total: serviceRequests.length,
    completed: serviceRequests.filter(r => r.status === 'completed').length,
    pending: serviceRequests.filter(r => r.status === 'pending').length,
    in_progress: serviceRequests.filter(r => r.status === 'in_progress').length,
  };

  if (isLoading) {
    return (
      <Layout title="היסטוריית פניות">
        <div className="flex justify-center items-center h-40">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="היסטוריית פניות">
      <div className="container max-w-6xl mx-auto p-4" dir="rtl">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-right">היסטוריית פניות שירות</h1>
          <p className="text-gray-600 text-right mt-2">צפה בכל הפניות שיצרת</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">סה״כ פניות</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-gray-600">הושלמו</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-600">{stats.in_progress}</div>
              <div className="text-sm text-gray-600">בטיפול</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
              <div className="text-sm text-gray-600">ממתינות</div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    placeholder="חיפוש בפניות..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pr-10 text-right"
                  />
                </div>
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="סטטוס" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל הסטטוסים</SelectItem>
                  <SelectItem value="pending">ממתין</SelectItem>
                  <SelectItem value="in_progress">בטיפול</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                  <SelectItem value="cancelled">בוטל</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue placeholder="עדיפות" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">כל העדיפויות</SelectItem>
                  <SelectItem value="urgent">דחופה</SelectItem>
                  <SelectItem value="high">גבוהה</SelectItem>
                  <SelectItem value="medium">בינונית</SelectItem>
                  <SelectItem value="low">נמוכה</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Service Requests List */}
        {serviceRequests.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">אין פניות להצגה</h3>
              <p className="text-gray-500">
                {searchTerm || statusFilter !== 'all' || priorityFilter !== 'all'
                  ? 'לא נמצאו פניות התואמות את הקריטריונים שבחרת'
                  : 'עדיין לא יצרת פניות שירות'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {serviceRequests.map((request) => {
              const statusInfo = getStatusInfo(request.status);

              return (
                <Card key={request.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div className="text-right flex-1">
                        <h3 className="text-lg font-semibold mb-1">{request.title}</h3>
                        <p className="text-sm text-gray-600 mb-2">
                          {request.project?.name} - {request.project?.address}
                        </p>
                      </div>
                      <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                    </div>

                    <div className="flex gap-2 flex-wrap mb-3">
                      <Badge className={getPriorityColor(request.priority)}>
                        {getPriorityName(request.priority)}
                      </Badge>
                      {request.service_categories && (
                        <Badge 
                          variant="outline"
                          style={{ 
                            borderColor: request.service_categories.color, 
                            color: request.service_categories.color 
                          }}
                        >
                          {request.service_categories.icon} {request.service_categories.name}
                        </Badge>
                      )}
                    </div>

                    <p className="text-gray-700 mb-4 line-clamp-2">{request.description}</p>

                    <div className="flex justify-between items-center text-sm text-gray-500">
                      <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          נוצר: {formatDateTime(request.created_at)}
                        </span>
                        {request.completed_at && (
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            הושלם: {formatDateTime(request.completed_at)}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span>{request.response_count || 0} תגובות</span>
                        {request.last_response_at && (
                          <span>תגובה אחרונה: {formatDateTime(request.last_response_at)}</span>
                        )}
                      </div>
                    </div>

                    {request.image_url && (
                      <div className="mt-4">
                        <img 
                          src={request.image_url} 
                          alt="תמונת הפנייה" 
                          className="max-w-full h-auto rounded-lg border max-h-48"
                        />
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default TenantHistoryPage;
