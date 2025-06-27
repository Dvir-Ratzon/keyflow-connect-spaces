
import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { AlertTriangle } from 'lucide-react';

interface Announcement {
  id: string;
  title: string;
  content: string;
  project_id: string;
  contractor_id: string;
  created_at: string;
  updated_at: string;
  projects?: {
    id: string;
    name: string;
  };
}

interface DeleteAnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  announcement: Announcement | null;
  onConfirm: () => void;
  isDeleting: boolean;
}

const DeleteAnnouncementDialog: React.FC<DeleteAnnouncementDialogProps> = ({
  open,
  onOpenChange,
  announcement,
  onConfirm,
  isDeleting
}) => {
  if (!announcement) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent dir="rtl">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-right flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            מחיקת הודעה
          </AlertDialogTitle>
          <AlertDialogDescription className="text-right">
            האם אתה בטוח שברצונך למחוק את ההודעה <strong>"{announcement.title}"</strong>?
            <br />
            <span className="text-red-600 font-medium">פעולה זו אינה ניתנת לביטול!</span>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex gap-2 justify-end">
          <AlertDialogCancel disabled={isDeleting}>
            ביטול
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? 'מוחק...' : 'מחק הודעה'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteAnnouncementDialog;
