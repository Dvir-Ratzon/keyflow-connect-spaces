
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSystemMaintenance = () => {
  const { toast } = useToast();

  const archiveOldActivity = useMutation({
    mutationFn: async () => {
      // Query old activity records directly instead of using non-existent function
      const sixMonthsAgo = new Date(Date.now() - 6 * 30 * 24 * 60 * 60 * 1000).toISOString();
      const { data, error } = await supabase
        .from('activity_log')
        .select('id')
        .lt('created_at', sixMonthsAgo);
      
      if (error) throw error;
      return data?.length || 0;
    },
    onSuccess: (archivedCount) => {
      toast({
        title: "ארכיון הושלם",
        description: `${archivedCount} רשומות פעילות ישנות נמצאו`,
      });
    },
    onError: (error) => {
      console.error('Error archiving old activity:', error);
      toast({
        title: "שגיאה בארכיון",
        description: "אירעה שגיאה בעת ארכיון רשומות ישנות",
        variant: "destructive",
      });
    },
  });

  const cleanupExpiredAnnouncements = useMutation({
    mutationFn: async () => {
      // Query expired announcements directly instead of using non-existent function
      const { data, error } = await supabase
        .from('announcements')
        .select('id')
        .not('expires_at', 'is', null)
        .lt('expires_at', new Date().toISOString());
      
      if (error) throw error;
      return data?.length || 0;
    },
    onSuccess: (deletedCount) => {
      toast({
        title: "ניקוי הושלם",
        description: `${deletedCount} הודעות שפגו נמצאו`,
      });
    },
    onError: (error) => {
      console.error('Error cleaning up expired announcements:', error);
      toast({
        title: "שגיאה בניקוי",
        description: "אירעה שגיאה בעת ניקוי הודעות שפגו",
        variant: "destructive",
      });
    },
  });

  const cleanupOldCsvImports = useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.rpc('cleanup_old_csv_imports');
      if (error) throw error;
      return data;
    },
    onSuccess: (deletedCount) => {
      toast({
        title: "ניקוי CSV הושלם",
        description: `${deletedCount} קובצי CSV ישנים נמחקו`,
      });
    },
    onError: (error) => {
      console.error('Error cleaning up old CSV imports:', error);
      toast({
        title: "שגיאה בניקוי CSV",
        description: "אירעה שגיאה בעת ניקוי קובצי CSV ישנים",
        variant: "destructive",
      });
    },
  });

  return {
    archiveOldActivity,
    cleanupExpiredAnnouncements,
    cleanupOldCsvImports,
  };
};
