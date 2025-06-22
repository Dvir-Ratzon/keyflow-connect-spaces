
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { AlertTriangle } from 'lucide-react';

type Project = Database['public']['Tables']['projects']['Row'];

interface DeleteProjectDialogProps {
  project: Project | null;
  isOpen: boolean;
  onClose: () => void;
  onProjectDeleted: () => void;
}

export const DeleteProjectDialog = ({ 
  project, 
  isOpen, 
  onClose, 
  onProjectDeleted 
}: DeleteProjectDialogProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { toast } = useToast();

  const handleDelete = async () => {
    if (!project) return;

    setIsDeleting(true);
    
    try {
      console.log('מתחיל מחיקת פרויקט:', project.id);
      
      const { error } = await supabase.rpc('delete_project_cascade', {
        project_id_param: project.id
      });

      if (error) {
        console.error('שגיאה במחיקת פרויקט:', error);
        throw error;
      }

      console.log('פרויקט נמחק בהצלחה');
      
      toast({
        title: "פרויקט נמחק בהצלחה",
        description: `הפרויקט "${project.name}" נמחק לצמיתות`,
      });

      onProjectDeleted();
      onClose();
      
    } catch (error: any) {
      console.error('שגיאה במחיקת פרויקט:', error);
      
      toast({
        title: "שגיאה במחיקת הפרויקט",
        description: error.message || "אירעה שגיאה בלתי צפויה",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] text-right" dir="rtl">
        <DialogHeader>
          <div className="flex items-center gap-3 text-right">
            <AlertTriangle className="h-6 w-6 text-destructive" />
            <DialogTitle className="text-right">מחיקת פרויקט</DialogTitle>
          </div>
          <DialogDescription className="text-right">
            האם אתה בטוח שברצונך למחוק את הפרויקט <strong>"{project?.name}"</strong>?
            <br />
            פעולה זו אינה הפיכה ותמחק את כל הנתונים הקשורים לפרויקט:
            <br />
            • כל פניות השירות
            <br />
            • כל הדיירים
            <br />
            • כל קודי הגישה
            <br />
            • כל ההודעות
          </DialogDescription>
        </DialogHeader>
        
        <DialogFooter className="flex gap-2 justify-start">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isDeleting}
            className="flex-1"
          >
            ביטול
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
            className="flex-1"
          >
            {isDeleting ? 'מוחק...' : 'מחק פרויקט'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
