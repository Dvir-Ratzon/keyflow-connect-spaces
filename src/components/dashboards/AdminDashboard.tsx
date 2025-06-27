
import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Users, 
  Building, 
  ClipboardList, 
  MessageSquare,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDate } from '@/lib/serviceRequestUtils';

// Helper function to get category display name
const getCategoryDisplayName = (category: string) => {
  const categoryMap: { [key: string]: string } = {
    'electricity': 'חשמל',
    'plumbing': 'אינסטלציה',
    'hvac': 'מיזוג אוויר',
    'gas': 'גז',
    'dampness': 'רטיבות',
    'windows': 'חלונות',
    'doors': 'דלתות',
    'cleaning': 'ניקיון',
    'painting': 'צביעה',
    'other': 'אחר'
  };
  return categoryMap[category] || category;
};

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Statistics queries
  const { data: stats } = useQuery({
    queryKey: ['admin-stats'],
    queryFn: async () => {
      const [contractors, tenants, projects, requests] = await Promise.all([
        supabase.from('profiles').select('id').eq('role', 'contractor'),
        supabase.from('profiles').select('id').eq('role', 'tenant'),
        supabase.from('projects').select('id'),
        supabase.from('service_requests').select('id, status')
      ]);

      const activeRequests = requests.data?.filter(r => r.status !== 'completed').length || 0;
      const completedRequests = requests.data?.filter(r => r.status === 'completed').length || 0;

      return {
        contractors: contractors.data?.length || 0,
        tenants: tenants.data?.length || 0,
        projects: projects.data?.length || 0,
        totalRequests: requests.data?.length || 0,
        activeRequests,
        completedRequests
      };
    }
  });

  // Recent activity
  const { data: recentRequests = [] } = useQuery({
    queryKey: ['admin-recent-requests'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          profiles!tenant_id(full_name, email),
          projects(name)
        `)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      return data || [];
    }
  });

  const { data: recentProjects = [] } = useQuery({
    queryKey: ['admin-recent-projects'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select(`
          *,
          profiles!contractor_id(full_name, company_name)
        `)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      return data || [];
    }
  });

  return (
    <div className="container mx-auto p-6 max-w-7xl" dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-right mb-2">לוח בקרה מנהל</h1>
        <p className="text-gray-600 text-right">סקירה כללית של המערכת</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">קבלנים</p>
                <p className="text-2xl font-bold">{stats?.contractors || 0}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">דיירים</p>
                <p className="text-2xl font-bold">{stats?.tenants || 0}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">פרויקטים</p>
                <p className="text-2xl font-bold">{stats?.projects || 0}</p>
              </div>
              <Building className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="text-right">
                <p className="text-sm font-medium text-gray-600">פניות פעילות</p>
                <p className="text-2xl font-bold">{stats?.activeRequests || 0}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview">סקירה</TabsTrigger>
          <TabsTrigger value="requests">פניות אחרונות</TabsTrigger>
          <TabsTrigger value="projects">פרויקטים חדשים</TabsTrigger>
        </TabsList>

        <TabsContent value="overview">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  ביצועים
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">פניות הושלמו</span>
                    <span className="font-semibold">{stats?.completedRequests || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">סה״כ פניות</span>
                    <span className="font-semibold">{stats?.totalRequests || 0}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">אחוז השלמה</span>
                    <span className="font-semibold">
                      {stats?.totalRequests ? 
                        Math.round((stats.completedRequests / stats.totalRequests) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-right flex items-center gap-2">
                  <MessageSquare className="w-5 h-5" />
                  פעילות אחרונה
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentRequests.slice(0, 3).map((request) => {
                    const statusInfo = getStatusInfo(request.status);
                    return (
                      <div key={request.id} className="flex justify-between items-center py-2 border-b last:border-b-0">
                        <div className="text-right">
                          <p className="text-sm font-medium">{request.title}</p>
                          <p className="text-xs text-gray-500">
                            {request.profiles?.full_name || 'לא ידוע'}
                          </p>
                        </div>
                        <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="requests">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">פניות שירות אחרונות</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentRequests.map((request) => {
                  const statusInfo = getStatusInfo(request.status);
                  
                  return (
                    <div key={request.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div className="text-right flex-1">
                          <h4 className="font-semibold">{request.title}</h4>
                          <p className="text-sm text-gray-600 mt-1">
                            דייר: {request.profiles?.full_name || request.profiles?.email || 'לא ידוע'}
                          </p>
                          <p className="text-sm text-gray-600">
                            פרויקט: {request.projects?.name || 'לא ידוע'}
                          </p>
                        </div>
                        <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                      </div>
                      
                      <div className="flex gap-2 mb-3">
                        <Badge className={getPriorityColor(request.priority)}>
                          {getPriorityName(request.priority)}
                        </Badge>
                        <Badge variant="outline">
                          {getCategoryDisplayName(request.category)}
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-gray-700 mb-3">{request.description}</p>
                      <p className="text-xs text-gray-500">
                        נוצר: {formatDate(request.created_at)}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="projects">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">פרויקטים חדשים</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentProjects.map((project) => (
                  <div key={project.id} className="border rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div className="text-right flex-1">
                        <h4 className="font-semibold">{project.name}</h4>
                        <p className="text-sm text-gray-600 mt-1">{project.address}</p>
                        <p className="text-sm text-gray-600">
                          קבלן: {project.profiles?.company_name || project.profiles?.full_name || 'לא ידוע'}
                        </p>
                      </div>
                      <Badge variant="outline">
                        {project.status === 'planning' ? 'בתכנון' :
                         project.status === 'active' ? 'פעיל' :
                         project.status === 'completed' ? 'הושלם' :
                         project.status === 'paused' ? 'מושהה' : project.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-3">
                      נוצר: {formatDate(project.created_at)}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default AdminDashboard;
