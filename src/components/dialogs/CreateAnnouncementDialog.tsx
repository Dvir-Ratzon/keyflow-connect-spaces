
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Database } from '@/integrations/supabase/types';
import CreateAnnouncementForm from './announcement/CreateAnnouncementForm';
import ProjectSelector from './announcement/ProjectSelector';
import RecipientTypeSelector from './announcement/RecipientTypeSelector';
import TenantSelector from './announcement/TenantSelector';
import { useCreateAnnouncement } from './announcement/useCreateAnnouncement';
import { useTenantsByProject } from './announcement/useTenantsByProject';

type Project = Database['public']['Tables']['projects']['Row'];

interface CreateAnnouncementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  onAnnouncementCreated: () => void;
}

const CreateAnnouncementDialog = ({
  open,
  onOpenChange,
  projects,
  onAnnouncementCreated,
}: CreateAnnouncementDialogProps) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    project_id: '',
    recipient_type: 'all',
    selected_tenants: [] as string[],
  });

  const { createAnnouncement, loading } = useCreateAnnouncement();
  const { data: tenants = [], isLoading: tenantsLoading } = useTenantsByProject(formData.project_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.content.trim() || !formData.project_id) {
      return;
    }

    if (formData.recipient_type === 'specific' && formData.selected_tenants.length === 0) {
      return;
    }

    const success = await createAnnouncement(formData);
    
    if (success) {
      setFormData({ 
        title: '', 
        content: '', 
        project_id: '', 
        recipient_type: 'all',
        selected_tenants: [] 
      });
      onOpenChange(false);
      onAnnouncementCreated();
    }
  };

  const handleTenantToggle = (tenantId: string) => {
    setFormData(prev => ({
      ...prev,
      selected_tenants: prev.selected_tenants.includes(tenantId)
        ? prev.selected_tenants.filter(id => id !== tenantId)
        : [...prev.selected_tenants, tenantId]
    }));
  };

  const handleProjectChange = (projectId: string) => {
    setFormData(prev => ({
      ...prev,
      project_id: projectId,
      selected_tenants: [],
    }));
  };

  const handleRecipientTypeChange = (value: string) => {
    setFormData(prev => ({ 
      ...prev, 
      recipient_type: value,
      selected_tenants: [] 
    }));
  };

  const handleFormUpdate = (data: { title: string; content: string }) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const isSubmitDisabled = loading || 
    !formData.title.trim() || 
    !formData.content.trim() || 
    !formData.project_id ||
    (formData.recipient_type === 'specific' && formData.selected_tenants.length === 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle>שלח הודעה לדיירים</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <ProjectSelector
            projects={projects}
            selectedProjectId={formData.project_id}
            onProjectChange={handleProjectChange}
          />

          {formData.project_id && (
            <RecipientTypeSelector
              recipientType={formData.recipient_type}
              onRecipientTypeChange={handleRecipientTypeChange}
            />
          )}

          {formData.project_id && formData.recipient_type === 'specific' && (
            <>
              {tenantsLoading ? (
                <div className="text-center py-4">
                  <div className="text-sm text-gray-500">טוען דיירים...</div>
                </div>
              ) : (
                <TenantSelector
                  tenants={tenants}
                  selectedTenants={formData.selected_tenants}
                  onTenantToggle={handleTenantToggle}
                />
              )}
            </>
          )}

          <CreateAnnouncementForm
            formData={{ title: formData.title, content: formData.content }}
            onUpdate={handleFormUpdate}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit" disabled={isSubmitDisabled}>
              {loading ? 'שולח...' : 'שלח הודעה'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAnnouncementDialog;
