
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText, Calendar, MapPin, User } from 'lucide-react';
import { toast } from 'sonner';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';
import { Spinner } from '@/components/ui/spinner';
import { getStatusInfo, getPriorityColor, getPriorityName, formatDateTime } from '@/lib/serviceRequestUtils';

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

const TenantServiceRequestsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateRequest, setShowCreateRequest] = useState(false);

  // Get tenant's projects
  const { data: tenantProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            description,
            status,
            profiles:contractor_id (
              full_name,
              company_name,
              company_logo_url
            )
          )
        `)
        .eq('tenant_id', profile.id);

      if (error) throw error;
      return data?.map((pt: any) => ({
        ...pt.project,
        unit_number: pt.unit_number,
        joined_at: pt.joined_at,
        contractor: pt.project?.profiles
      })).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
  });

  // Get service requests
  const { data: serviceRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ['tenant-service-requests', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

      const { data, error } = await supabase
        .from('service_requests')
        .select(`
          *,
          project:project_id (
            name
          )
        `)
        .eq('tenant_id', profile.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id,
  });

  if (projectsLoading || requestsLoading) {
    return (
      <div className="p-8">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-8" dir="rtl">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold">פניות שירות</h1>
          <Button onClick={() => setShowCreateRequest(true)} disabled={tenantProjects.length === 0}>
            <Plus className="h-4 w-4 ml-2" />
            פנייה חדשה
          </Button>
        </div>
        <p className="text-gray-600">נהל את כל פניות השירות שלך</p>
      </div>

      {/* Service Requests List */}
      <div className="space-y-4">
        {serviceRequests.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FileText className="h-16 w-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">אין פניות שירות עדיין</h3>
              <p className="text-gray-600 mb-6">צור את הפנייה הראשונה שלך</p>
              <Button onClick={() => setShowCreateRequest(true)} disabled={tenantProjects.length === 0}>
                <Plus className="h-4 w-4 ml-2" />
                צור פנייה חדשה
              </Button>
            </CardContent>
          </Card>
        ) : (
          serviceRequests.map((request) => {
            const statusInfo = getStatusInfo(request.status);
            
            return (
              <Card key={request.id} className="hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="text-right">
                      <h3 className="text-xl font-semibold mb-1">{request.title}</h3>
                      <p className="text-sm text-gray-600">{request.project?.name}</p>
                    </div>
                    <Badge className={statusInfo.color}>{statusInfo.label}</Badge>
                  </div>

                  <div className="flex gap-2 mb-4">
                    <Badge className={getPriorityColor(request.priority)}>
                      {getPriorityName(request.priority)}
                    </Badge>
                    <Badge variant="outline">
                      {getCategoryDisplayName(request.category)}
                    </Badge>
                  </div>

                  <p className="text-gray-700 mb-4">{request.description}</p>

                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-4 w-4" />
                    <span>נוצר ב: {formatDateTime(request.created_at)}</span>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      <CreateServiceRequestDialog
        open={showCreateRequest}
        onOpenChange={setShowCreateRequest}
        projects={tenantProjects}
        onRequestCreated={() => {
          queryClient.invalidateQueries({ queryKey: ['tenant-service-requests'] });
          setShowCreateRequest(false);
          toast.success('הפנייה נוצרה בהצלחה');
        }}
      />
    </div>
  );
};

export default TenantServiceRequestsPage;
