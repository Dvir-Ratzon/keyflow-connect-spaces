
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Layout from '@/components/Layout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar, User } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

interface ServiceRequest {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  category: string;
  created_at: string;
  updated_at: string;
  completed_at: string;
  project: {
    name: string;
    address: string;
  };
}

const TenantHistoryPage = () => {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('all');

  const { data: serviceRequests = [], isLoading } = useQuery({
    queryKey: ['tenant-service-requests-history', profile?.id],
    queryFn: async (): Promise<ServiceRequest[]> => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          project:project_id (
            name,
            address
          )
        `)
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching service requests:', error);
        throw error;
      }

      return data as ServiceRequest[];
    },
    enabled: !!profile?.id,
  });

  const filteredRequests = serviceRequests.filter(req => {
    if (activeTab === 'all') return true;
    return req.status === activeTab;
  });

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'pending':
        return { label: 'ממתין', color: 'bg-yellow-100 text-yellow-800' };
      case 'in_progress':
        return { label: 'בטיפול', color: 'bg-blue-100 text-blue-800' };
      case 'completed':
        return { label: 'הושלם', color: 'bg-green-100 text-green-800' };
      case 'cancelled':
        return { label: 'בוטל', color: 'bg-red-100 text-red-800' };
      default:
        return { label: status, color: 'bg-gray-100 text-gray-800' };
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'low': return 'bg-gray-100 text-gray-800';
      case 'medium': return 'bg-blue-100 text-blue-800';
      case 'high': return 'bg-yellow-100 text-yellow-800';
      case 'urgent': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityName = (priority: string) => {
    const priorities: Record<string, string> = {
      'low': 'נמוכה',
      'medium': 'בינונית',
      'high': 'גבוהה',
      'urgent': 'דחופה'
    };
    return priorities[priority] || priority;
  };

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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat('he-IL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    }).format(date);
  };

  if (isLoading) {
    return (
      <Layout title="היסטוריית פניות">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </Layout>
    );
  }

  return (
    <Layout title="היסטוריית פניות">
      <div className="container max-w-6xl mx-auto p-4" dir="rtl">
        <Card>
          <CardHeader>
            <CardTitle>היסטוריית פניות שירות</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-5 mb-6">
                <TabsTrigger value="all">הכל</TabsTrigger>
                <TabsTrigger value="pending">ממתין</TabsTrigger>
                <TabsTrigger value="in_progress">בטיפול</TabsTrigger>
                <TabsTrigger value="completed">הושלם</TabsTrigger>
                <TabsTrigger value="cancelled">בוטל</TabsTrigger>
              </TabsList>

              <TabsContent value={activeTab}>
                {filteredRequests.length === 0 ? (
                  <div className="text-center p-10 border border-dashed rounded-lg">
                    <p className="text-muted-foreground">אין פניות שירות להצגה בקטגוריה זו</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {filteredRequests.map((request) => {
                      const statusInfo = getStatusInfo(request.status);

                      return (
                        <div key={request.id} className="bg-card p-4 rounded-lg border">
                          <div className="flex justify-between items-start mb-3">
                            <div className="space-y-2">
                              <h3 className="font-medium text-lg">{request.title}</h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <User className="h-4 w-4" />
                                <span>פרויקט: {request.project?.name}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="h-4 w-4" />
                                <span>נוצר: {formatDate(request.created_at)}</span>
                              </div>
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

                          <div className="bg-muted p-3 rounded">
                            <p className="whitespace-pre-wrap">{request.description}</p>
                          </div>

                          {request.completed_at && (
                            <div className="mt-3 text-sm text-green-600">
                              הושלם: {formatDate(request.completed_at)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
};

export default TenantHistoryPage;
