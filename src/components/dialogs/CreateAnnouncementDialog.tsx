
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
import { uiLogger } from '@/utils/logger';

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
  const [attachments, setAttachments] = useState<File[]>([]);

  const { createAnnouncement, loading, uploadProgress } = useCreateAnnouncement();
  const { data: tenants = [], isLoading: tenantsLoading, error: tenantsError } = useTenantsByProject(formData.project_id);

  uiLogger.debug('CreateAnnouncementDialog state', {
    selectedProjectId: formData.project_id,
    recipientType: formData.recipient_type,
    selectedTenants: formData.selected_tenants,
    tenantsCount: tenants.length,
    tenantsLoading: tenantsLoading,
    hasTenantsError: !!tenantsError
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    uiLogger.info('Submitting announcement', { title: formData.title, projectId: formData.project_id });
    
    if (!formData.title.trim() || !formData.content.trim() || !formData.project_id) {
      uiLogger.warn('Missing required fields for announcement');
      return;
    }

    if (formData.recipient_type === 'specific' && formData.selected_tenants.length === 0) {
      uiLogger.warn('No tenants selected for specific announcement');
      return;
    }

    const success = await createAnnouncement(formData, attachments);
    
    if (success) {
      uiLogger.info('Announcement created successfully');
      // איפוס הטופס
      setFormData({ 
        title: '', 
        content: '', 
        project_id: '', 
        recipient_type: 'all',
        selected_tenants: [] 
      });
      setAttachments([]);
      
      // סגירת החלון
      onOpenChange(false);
      
      // רענון הנתונים
      onAnnouncementCreated();
    }
  };

  const handleTenantToggle = (tenantId: string) => {
    uiLogger.debug('Toggling tenant selection', { tenantId });
    setFormData(prev => ({
      ...prev,
      selected_tenants: prev.selected_tenants.includes(tenantId)
        ? prev.selected_tenants.filter(id => id !== tenantId)
        : [...prev.selected_tenants, tenantId]
    }));
  };

  const handleProjectChange = (projectId: string) => {
    uiLogger.info('Project changed', { projectId });
    setFormData(prev => ({
      ...prev,
      project_id: projectId,
      recipient_type: 'all',
      selected_tenants: [],
    }));
  };

  const handleRecipientTypeChange = (value: string) => {
    uiLogger.info('Recipient type changed', { recipientType: value });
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
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto bg-gray-50 shadow-2xl rounded-2xl p-0" dir="rtl">
        <div className="p-8 pb-0">
          <DialogHeader>
            <DialogTitle className="text-2xl font-bold text-blue-700 mb-1 text-right">שלח הודעה לדיירים</DialogTitle>
            <p className="text-gray-500 text-sm mb-4 text-right">ההודעה תישלח לכל הדיירים או לדיירים שתבחר בפרויקט הנבחר.</p>
          </DialogHeader>
        </div>
        <hr className="border-gray-200 mb-0" />
        <form onSubmit={handleSubmit} className="space-y-6 p-8 pt-6">
          <div className="space-y-4">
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
              <div>
                <TenantSelector
                  tenants={tenants}
                  selectedTenants={formData.selected_tenants}
                  onTenantToggle={handleTenantToggle}
                  isLoading={tenantsLoading}
                />
                {tenantsError && (
                  <div className="text-red-500 text-sm mt-2 p-3 bg-red-50 rounded-md border border-red-200" dir="rtl">
                    <p className="font-medium">שגיאה בטעינת הדיירים</p>
                    <p className="text-xs mt-1">נסה לרענן את הדף או לבחור פרויקט אחר</p>
                  </div>
                )}
              </div>
            )}

            <CreateAnnouncementForm
              formData={{ title: formData.title, content: formData.content }}
              onUpdate={handleFormUpdate}
              attachments={attachments}
              onAttachmentsChange={setAttachments}
              uploadProgress={uploadProgress}
              isUploading={loading}
            />
          </div>

          <div className="flex justify-end gap-4 mt-8">
            <Button 
              type="button" 
              variant="outline" 
              size="lg" 
              className="px-8 py-3 rounded-lg text-base" 
              onClick={() => onOpenChange(false)}
              disabled={loading}
            >
              ביטול
            </Button>
            <Button 
              type="submit" 
              size="lg" 
              className="px-8 py-3 rounded-lg text-base bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all duration-200" 
              disabled={isSubmitDisabled}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  {uploadProgress > 0 ? `מעלה קבצים ${Math.round(uploadProgress)}%` : 'שולח...'}
                </div>
              ) : (
                'שלח הודעה'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAnnouncementDialog;
