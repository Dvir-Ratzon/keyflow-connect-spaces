
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface PerformanceMetrics {
  avg_response_time_hours: number;
  completion_rate: number;
  tenant_satisfaction: number;
  active_projects: number;
  total_documents: number;
}

export const useContractorPerformanceMetrics = (
  contractorId?: string, 
  periodMonths: number = 3
) => {
  return useQuery({
    queryKey: ['contractor-performance-metrics', contractorId, periodMonths],
    queryFn: async (): Promise<PerformanceMetrics | null> => {
      if (!contractorId) {
        return null;
      }

      try {
        // Get active projects count
        const { data: projectsData } = await supabase
          .from('projects')
          .select('id')
          .eq('contractor_id', contractorId)
          .eq('status', 'active');

        const activeProjects = projectsData?.length || 0;

        // Get documents count
        const { data: documentsData } = await supabase
          .from('tenant_documents')
          .select('id')
          .in('project_id', (projectsData || []).map(p => p.id));

        const totalDocuments = documentsData?.length || 0;

        // Get feedback rating
        const { data: feedbackData } = await supabase
          .from('tenant_feedback')
          .select('rating')
          .eq('contractor_id', contractorId)
          .not('rating', 'is', null);

        const avgRating = (feedbackData && feedbackData.length > 0)
          ? feedbackData.reduce((sum, f) => sum + (f.rating || 0), 0) / feedbackData.length
          : 0;

        // Get completion rate
        const { data: requestsData } = await supabase
          .from('service_requests')
          .select('status')
          .eq('contractor_id', contractorId);

        const completionRate = (requestsData && requestsData.length > 0)
          ? (requestsData.filter(r => r.status === 'completed').length / requestsData.length) * 100
          : 0;

        return {
          avg_response_time_hours: 24, // Default placeholder
          completion_rate: completionRate,
          tenant_satisfaction: avgRating,
          active_projects: activeProjects,
          total_documents: totalDocuments,
        };
      } catch (error) {
        console.error('Error in useContractorPerformanceMetrics:', error);
        throw error;
      }
    },
    enabled: !!contractorId,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes (replaces cacheTime)
  });
};
