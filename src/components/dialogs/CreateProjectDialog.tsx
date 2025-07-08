
import { useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useProjectCreation } from '@/hooks/useProjectCreation';
import { ProjectCreationForm } from '@/components/forms/ProjectCreationForm';
import { ProjectCodeDisplay } from '@/components/ui/ProjectCodeDisplay';
import { ProjectFormData } from '@/lib/formSchemas';

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated: () => void;
}

const CreateProjectDialog = ({ open, onOpenChange, onProjectCreated }: CreateProjectDialogProps) => {
  const { loading, projectCode, createProject, resetProjectCode } = useProjectCreation();

  const handleFormSubmit = async (formData: ProjectFormData) => {
    // Ensure all required fields are present
    if (!formData.name || !formData.address || !formData.start_date) {
      console.error('Missing required form data');
      return;
    }
    
    const result = await createProject({
      name: formData.name,
      address: formData.address,
      start_date: formData.start_date
    });
    
    if (result.success) {
      onProjectCreated();
    }
  };

  const handleClose = () => {
    resetProjectCode();
    onOpenChange(false);
  };

  useEffect(() => {
    if (!open) {
      resetProjectCode();
    }
  }, [open, resetProjectCode]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>
            {projectCode ? 'פרויקט נוצר בהצלחה!' : 'יצירת פרויקט חדש'}
          </DialogTitle>
        </DialogHeader>
        
        {projectCode ? (
          <ProjectCodeDisplay projectCode={projectCode} onClose={handleClose} />
        ) : (
          <ProjectCreationForm 
            onSubmit={handleFormSubmit}
            loading={loading}
            onCancel={handleClose}
          />
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectDialog;
