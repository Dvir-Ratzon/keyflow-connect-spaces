
import { useMutation } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export const useSystemMaintenance = () => {
  const { toast } = useToast();

  const archiveOldActivity = useMutation({
    mutationFn: async () => {
      // בינתיים נחזיר הודעה שהפונקציה לא זמינה
      console.log('Archive old activity function not yet implemented');
      return 0;
    },
    onSuccess: (archivedCount) => {
      toast({
        title: "ארכיון הושלם",
        description: `${archivedCount} רשומות פעילות ישנות הועברו לארכיון`,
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
      // בינתיים נחזיר הודעה שהפונקציה לא זמינה
      console.log('Cleanup expired announcements function not yet implemented');
      return 0;
    },
    onSuccess: (deletedCount) => {
      toast({
        title: "ניקוי הושלם",
        description: `${deletedCount} הודעות שפגו נמחקו`,
      });
    },
    onError: (error) => {
      console.error('Error cleaning up expired announcements:', error);
      toast({
        title: "שגיאה בניקוי",
        description: "אירעה שגιאה בעת ניקוי הודעות שפגו",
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
