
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

  // Fetch announcements with tenant names
  const { data: announcements = [], isLoading: announcementsLoading, refetch: refetchAnnouncements } = useQuery({
    queryKey: ['contractor-announcements', user?.id],
    queryFn: async (): Promise<Announcement[]> => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('announcements')
        .select(`
          *,
          projects!inner (
            id,
            name
          ),
          profiles!announcements_target_tenant_id_fkey (
            id,
            full_name
          )
        `)
        .eq('contractor_id', user.id)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching announcements:', error);
        throw error;
      }

      // Transform the data to match our interface
      const transformedData = (data || []).map(announcement => ({
        ...announcement,
        target_tenant: announcement.profiles ? {
          id: announcement.profiles.id,
          full_name: announcement.profiles.full_name
        } : null
      }));

      return transformedData;
    },
    enabled: !!user?.id,
  });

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
    onSuccess: () => {
      toast({
        title: "הצלחה",
        description: "ההודעה נמחקה בהצלחה",
      });
      queryClient.invalidateQueries({ queryKey: ['contractor-announcements'] });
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
