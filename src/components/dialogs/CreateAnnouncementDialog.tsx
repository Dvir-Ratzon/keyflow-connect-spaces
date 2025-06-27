
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Database } from '@/integrations/supabase/types';
import { useQuery } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';

type Project = Database['public']['Tables']['projects']['Row'];

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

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
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    project_id: '',
    recipient_type: 'all', // 'all' or 'specific'
    selected_tenants: [] as string[],
  });

  // Fetch tenants for selected project
  const { data: tenants = [] } = useQuery({
    queryKey: ['project-tenants', formData.project_id],
    queryFn: async (): Promise<TenantWithProjectData[]> => {
      if (!formData.project_id) return [];

      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          *,
          tenant:profiles!project_tenants_tenant_id_fkey(
            id,
            full_name,
            email
          )
        `)
        .eq('project_id', formData.project_id);

      if (error) {
        console.error('Error fetching tenants:', error);
        return [];
      }

      return (data || []).filter(t => t.tenant !== null);
    },
    enabled: !!formData.project_id,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id || !formData.title || !formData.content || !formData.project_id) return;

    if (formData.recipient_type === 'specific' && formData.selected_tenants.length === 0) {
      toast.error('יש לבחור לפחות דייר אחד');
      return;
    }

    setLoading(true);
    try {
      if (formData.recipient_type === 'all') {
        // Create announcement for all tenants (existing functionality)
        const { error } = await supabase
          .from('announcements')
          .insert({
            title: formData.title,
            content: formData.content,
            project_id: formData.project_id,
            contractor_id: profile.id,
          });

        if (error) throw error;
      } else {
        // Create individual announcements for selected tenants
        const announcementData = formData.selected_tenants.map(tenantId => ({
          title: formData.title,
          content: formData.content,
          project_id: formData.project_id,
          contractor_id: profile.id,
          target_tenant_id: tenantId,
        }));

        const { error } = await supabase
          .from('announcements')
          .insert(announcementData);

        if (error) throw error;
      }

      toast.success('הודעה נוצרה בהצלחה', {
        description: formData.recipient_type === 'all' 
          ? 'הודעתך נשלחה לכל הדיירים בפרויקט'
          : `הודעתך נשלחה ל-${formData.selected_tenants.length} דיירים`
      });

      setFormData({ 
        title: '', 
        content: '', 
        project_id: '', 
        recipient_type: 'all',
        selected_tenants: [] 
      });
      onOpenChange(false);
      onAnnouncementCreated();
    } catch (error) {
      console.error('Error creating announcement:', error);
      toast.error('אירעה שגיאה ביצירת ההודעה');
    } finally {
      setLoading(false);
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
      selected_tenants: [], // Reset selected tenants when project changes
    }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto" dir="rtl">
        <DialogHeader>
          <DialogTitle>שלח הודעה לדיירים</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="project">פרויקט</Label>
            <Select
              value={formData.project_id}
              onValueChange={handleProjectChange}
            >
              <SelectTrigger>
                <SelectValue placeholder="בחר פרויקט" />
              </SelectTrigger>
              <SelectContent>
                {projects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {formData.project_id && (
            <div className="space-y-3">
              <Label>נמעני ההודעה</Label>
              <RadioGroup
                value={formData.recipient_type}
                onValueChange={(value) => setFormData(prev => ({ 
                  ...prev, 
                  recipient_type: value,
                  selected_tenants: [] 
                }))}
                className="space-y-2"
              >
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="all" id="all" />
                  <Label htmlFor="all">כל הדיירים בפרויקט</Label>
                </div>
                <div className="flex items-center space-x-2 space-x-reverse">
                  <RadioGroupItem value="specific" id="specific" />
                  <Label htmlFor="specific">דיירים ספציפיים</Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {formData.recipient_type === 'specific' && tenants.length > 0 && (
            <div className="space-y-3">
              <Label>בחר דיירים</Label>
              <div className="max-h-40 overflow-y-auto border rounded-md p-3 space-y-2">
                {tenants.map((tenant) => (
                  <div key={tenant.tenant_id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      <input
                        type="checkbox"
                        id={tenant.tenant_id}
                        checked={formData.selected_tenants.includes(tenant.tenant_id)}
                        onChange={() => handleTenantToggle(tenant.tenant_id)}
                        className="h-4 w-4"
                      />
                      <Label htmlFor={tenant.tenant_id} className="cursor-pointer">
                        {tenant.tenant?.full_name}
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      {tenant.unit_number && (
                        <Badge variant="outline" className="text-xs">
                          יחידה {tenant.unit_number}
                        </Badge>
                      )}
                      <span className="text-xs text-gray-500">{tenant.tenant?.email}</span>
                    </div>
                  </div>
                ))}
              </div>
              {formData.selected_tenants.length > 0 && (
                <p className="text-sm text-blue-600">
                  נבחרו {formData.selected_tenants.length} דיירים
                </p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="title">כותרת ההודעה</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="הזן כותרת..."
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">תוכן ההודעה</Label>
            <Textarea
              id="content"
              value={formData.content}
              onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              placeholder="הזן את תוכן ההודעה..."
              className="min-h-[100px]"
              required
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'שולח...' : 'שלח הודעה'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAnnouncementDialog;
