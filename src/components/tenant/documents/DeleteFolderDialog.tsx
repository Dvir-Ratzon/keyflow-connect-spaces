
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

interface DeleteFolderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  folderName: string;
  onConfirm: () => void;
  isDeleting: boolean;
}

export const DeleteFolderDialog = ({
  open,
  onOpenChange,
  folderName,
  onConfirm,
  isDeleting,
}: DeleteFolderDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent dir="rtl" className="sm:max-w-md">
        <AlertDialogHeader className="text-right">
          <AlertDialogTitle>מחיקת תיקיה</AlertDialogTitle>
          <AlertDialogDescription className="text-right">
            האם אתה בטוח שברצונך למחוק את התיקיה "{folderName}"?
            <br />
            פעולה זו תמחק גם את כל המסמכים בתיקיה ולא ניתן לבטלה.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex gap-2 sm:justify-start">
          <AlertDialogCancel disabled={isDeleting}>
            ביטול
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? 'מוחק...' : 'מחק תיקיה'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
