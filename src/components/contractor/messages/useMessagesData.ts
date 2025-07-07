
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  target_tenant_id: string | null;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
  target_tenant?: {
    id: string;
    full_name: string;
  } | null;
}

export const useMessagesData = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [messageFilter, setMessageFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Fetch contractor's projects
  const { data: projects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['contractor-projects', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('contractor_id', user.id)
        .order('name');

      if (error) {
        console.error('Error fetching projects:', error);
        throw error;
      }

      return data || [];
    },
    enabled: !!user?.id,
  });

  // Fetch announcements with enhanced data fetching
  const { data: announcements = [], isLoading: announcementsLoading } = useQuery({
    queryKey: ['contractor-announcements', user?.id],
    queryFn: async (): Promise<Announcement[]> => {
      if (!user?.id) return [];

      console.log('🔍 Starting to fetch announcements for contractor:', user.id);

      // Get announcements with projects
      const { data: announcementsData, error: announcementsError } = await supabase
        .from('announcements')
        .select(`
          *,
          projects!inner (
            id,
            name
          )
        `)
        .eq('contractor_id', user.id)
        .order('created_at', { ascending: false });

      if (announcementsError) {
        console.error('❌ Error fetching announcements:', announcementsError);
        throw announcementsError;
      }

      if (!announcementsData || announcementsData.length === 0) {
        console.log('📝 No announcements found');
        return [];
      }

      console.log('📋 Found announcements:', announcementsData.length);
      console.log('📋 Announcements data:', announcementsData.map(a => ({
        id: a.id,
        title: a.title,
        target_tenant_id: a.target_tenant_id
      })));

      // Get unique tenant IDs that are not null
      const tenantIds = Array.from(new Set(
        announcementsData
          .map(a => a.target_tenant_id)
          .filter(id => id !== null)
      )) as string[];

      console.log('👥 Unique tenant IDs to fetch:', tenantIds);

      // Fetch tenant data if there are any specific targets
      let tenantsMap: Record<string, { id: string; full_name: string }> = {};
      if (tenantIds.length > 0) {
        console.log('🔄 Fetching tenant profiles...');
        const { data: tenantsData, error: tenantsError } = await supabase
          .from('profiles')
          .select('id, full_name')
          .in('id', tenantIds);

        if (tenantsError) {
          console.error('❌ Error fetching tenant data:', tenantsError);
        } else if (tenantsData) {
          console.log('👤 Fetched tenant profiles:', tenantsData);
          tenantsMap = tenantsData.reduce((acc, tenant) => {
            acc[tenant.id] = tenant;
            return acc;
          }, {} as Record<string, { id: string; full_name: string }>);
          console.log('🗂️ Tenants map created:', tenantsMap);
        }
      }

      // Combine the data
      const enrichedAnnouncements: Announcement[] = announcementsData.map(announcement => {
        const targetTenant = announcement.target_tenant_id 
          ? tenantsMap[announcement.target_tenant_id] || null
          : null;
        
        console.log(`📢 Processing announcement "${announcement.title}":`, {
          target_tenant_id: announcement.target_tenant_id,
          found_tenant: targetTenant,
          has_tenant_data: !!targetTenant
        });

        return {
          ...announcement,
          target_tenant: targetTenant
        };
      });

      console.log('✅ Final enriched announcements:', enrichedAnnouncements.map(a => ({
        id: a.id,
        title: a.title,
        target_tenant_id: a.target_tenant_id,
        target_tenant: a.target_tenant
      })));

      return enrichedAnnouncements;
    },
    enabled: !!user?.id,
  });

  // Enhanced refetch function with proper cache invalidation
  const refetchAnnouncements = async () => {
    console.log('🔄 Starting enhanced announcements refetch...');
    try {
      // Invalidate and refetch both projects and announcements
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['contractor-announcements'] }),
        queryClient.invalidateQueries({ queryKey: ['contractor-projects'] }),
        queryClient.invalidateQueries({ queryKey: ['announcement-file-counts'] })
      ]);
      
      // Force refetch with fresh data
      await Promise.all([
        queryClient.refetchQueries({ queryKey: ['contractor-announcements', user?.id] }),
        queryClient.refetchQueries({ queryKey: ['contractor-projects', user?.id] })
      ]);
      
      console.log('✅ Enhanced refetch completed successfully');
      
      toast({
        title: "מעולה",
        description: "רשימת ההודעות עודכנה בהצלחה",
      });
    } catch (error) {
      console.error('❌ Error during enhanced refetch:', error);
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה בעדכון רשימת ההודעות",
        variant: "destructive",
      });
    }
  };

  // Delete announcement mutation
  const deleteAnnouncementMutation = useMutation({
    mutationFn: async (announcementId: string) => {
      // Delete the announcement
      const { error: announcementError } = await supabase
        .from('announcements')
        .delete()
        .eq('id', announcementId)
        .eq('contractor_id', user?.id);
      if (announcementError) throw announcementError;

      // Delete related contractor_activities
      const { error: activityError } = await supabase
        .from('contractor_activities')
        .delete()
        .eq('related_entity_id', announcementId)
        .eq('activity_type', 'announcement');
      if (activityError) throw activityError;
    },
    onSuccess: async () => {
      toast({
        title: "הצלחה",
        description: "ההודעה נמחקה בהצלחה",
      });
      // Use enhanced refetch for immediate updates
      await refetchAnnouncements();
    },
    onError: (error) => {
      console.error('Error deleting announcement:', error);
      toast({
        title: "שגיאה",
        description: "אירעה שגיאה במחיקת ההודעה",
        variant: "destructive",
      });
    },
  });

  // Filter announcements based on all criteria
  const filteredAnnouncements = announcements.filter(announcement => {
    // Search filter - now includes tenant names
    const matchesSearch = searchTerm === '' || 
      announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      announcement.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (announcement.target_tenant?.full_name && 
       announcement.target_tenant.full_name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Project filter
    const matchesProject = selectedProject === 'all' || announcement.project_id === selectedProject;
    
    // Message type filter
    const matchesMessageType = messageFilter === 'all' || 
      (messageFilter === 'general' && !announcement.target_tenant_id) ||
      (messageFilter === 'targeted' && announcement.target_tenant_id);
    
    // Date filter
    const matchesDate = (() => {
      if (dateFilter === 'all') return true;
      
      const announcementDate = new Date(announcement.created_at);
      const now = new Date();
      
      switch (dateFilter) {
        case 'week':
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return announcementDate >= weekAgo;
        case 'month':
          return announcementDate.getMonth() === now.getMonth() && 
                 announcementDate.getFullYear() === now.getFullYear();
        case 'year':
          return announcementDate.getFullYear() === now.getFullYear();
        default:
          return true;
      }
    })();
    
    return matchesSearch && matchesProject && matchesMessageType && matchesDate;
  });

  return {
    projects,
    announcements: filteredAnnouncements,
    searchTerm,
    setSearchTerm,
    selectedProject,
    setSelectedProject,
    messageFilter,
    setMessageFilter,
    dateFilter,
    setDateFilter,
    projectsLoading,
    announcementsLoading,
    refetchAnnouncements,
    deleteAnnouncementMutation
  };
};
