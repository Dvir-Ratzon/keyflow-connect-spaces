
import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import CreateServiceRequestDialog from '@/components/dialogs/CreateServiceRequestDialog';
import { Spinner } from '@/components/ui/spinner';
import TenantServiceRequestsHeader from './service-requests/TenantServiceRequestsHeader';
import TenantServiceRequestsStats from './service-requests/TenantServiceRequestsStats';
import TenantServiceRequestsFilters from './service-requests/TenantServiceRequestsFilters';
import ServiceRequestsList from './service-requests/ServiceRequestsList';
import MessageToContractorDialog from './service-requests/MessageToContractorDialog';
import { useTenantStats } from '@/hooks/useTenantStats';

const TenantServiceRequestsPage = () => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [showCreateRequest, setShowCreateRequest] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showMessageDialog, setShowMessageDialog] = useState(false);

  // Get tenant stats including messages
  const { data: tenantStats } = useTenantStats();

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

  // Filter service requests
  const filteredRequests = serviceRequests.filter(request => {
    const matchesSearch = request.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Calculate statistics - use tenantStats if available, otherwise calculate from serviceRequests
  const stats = tenantStats ? {
    total: tenantStats.totalRequests,
    pending: serviceRequests.filter(r => r.status === 'pending').length,
    inProgress: tenantStats.activeRequests - serviceRequests.filter(r => r.status === 'pending').length,
    completed: tenantStats.completedRequests,
    highPriority: serviceRequests.filter(r => r.priority === 'high').length,
    messagesSent: tenantStats.messagesSent
  } : {
    total: serviceRequests.length,
    pending: serviceRequests.filter(r => r.status === 'pending').length,
    inProgress: serviceRequests.filter(r => r.status === 'in_progress').length,
    completed: serviceRequests.filter(r => r.status === 'completed').length,
    highPriority: serviceRequests.filter(r => r.priority === 'high').length
  };

  if (projectsLoading || requestsLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-6" dir="rtl">
        <div className="flex justify-center items-center h-40">
          <Spinner />
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
      <TenantServiceRequestsHeader onOpenMessageDialog={() => setShowMessageDialog(true)} />
      
      <TenantServiceRequestsStats stats={stats} />

      <TenantServiceRequestsFilters
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        statusFilter={statusFilter}
        onStatusFilterChange={setStatusFilter}
      />

      <ServiceRequestsList
        requests={filteredRequests}
        totalRequests={serviceRequests.length}
        onOpenMessageDialog={() => setShowMessageDialog(true)}
      />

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

      <MessageToContractorDialog
        open={showMessageDialog}
        onOpenChange={setShowMessageDialog}
      />
    </div>
  );
};

export default TenantServiceRequestsPage;
