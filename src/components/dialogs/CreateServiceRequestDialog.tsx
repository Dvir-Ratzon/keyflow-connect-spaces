
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

interface CreateServiceRequestDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projectId: string;
  onRequestCreated: () => void;
}

const CreateServiceRequestDialog = ({ open, onOpenChange, projectId, onRequestCreated }: CreateServiceRequestDialogProps) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [contractorId, setContractorId] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    priority: 'medium' as const,
  });

  const categories = [
    'אינסטלציה',
    'חשמל',
    'טיח ובנייה',
    'צבע',
    'רצפות',
    'מסגרות',
    'מזגנים',
    'מעליות',
    'ניקיון',
    'אחר'
  ];

  useEffect(() => {
    const fetchContractor = async () => {
      if (!projectId) return;
      
      const { data: project } = await supabase
        .from('projects')
        .select('contractor_id')
        .eq('id', projectId)
        .single();
      
      if (project) {
        setContractorId(project.contractor_id);
      }
    };

    fetchContractor();
  }, [projectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id || !projectId || !contractorId) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('service_requests')
        .insert({
          title: formData.title,
          description: formData.description,
          category: formData.category,
          priority: formData.priority,
          project_id: projectId,
          tenant_id: profile.id,
          contractor_id: contractorId,
        });

      if (error) throw error;

      toast.success('קריאת השירות נוצרה בהצלחה!');
      onRequestCreated();
      onOpenChange(false);
      setFormData({
        title: '',
        description: '',
        category: '',
        priority: 'medium',
      });
    } catch (error) {
      console.error('Error creating service request:', error);
      toast.error('שגיאה ביצירת קריאת השירות');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>קריאת שירות חדשה</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">כותרת</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="תיאור קצר של הבעיה"
              required
              className="text-right"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">קטגוריה</Label>
            <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
              <SelectTrigger>
                <SelectValue placeholder="בחר קטגוריה" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="priority">עדיפות</Label>
            <Select value={formData.priority} onValueChange={(value: any) => setFormData({ ...formData, priority: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">נמוך</SelectItem>
                <SelectItem value="medium">בינוני</SelectItem>
                <SelectItem value="high">גבוה</SelectItem>
                <SelectItem value="urgent">דחוף</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">תיאור מפורט</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="תאר את הבעיה בפירוט"
              required
              className="text-right"
              rows={4}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'יוצר...' : 'צור קריאה'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateServiceRequestDialog;
