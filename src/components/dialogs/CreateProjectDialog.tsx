import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated: () => void;
}

const CreateProjectDialog = ({ open, onOpenChange, onProjectCreated }: CreateProjectDialogProps) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [projectCode, setProjectCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
    status: 'planning' as const,
    startDate: '',
    endDate: '',
  });

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('קוד הפרויקט הועתק ללוח');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('שגיאה בהעתקת הקוד');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) {
      toast.error('לא ניתן לזהות את המשתמש');
      return;
    }

    setLoading(true);
    try {
      console.log('Creating project with contractor_id:', profile.id);
      
      // Generate access code for legacy compatibility
      const { data: accessCodeResult, error: accessCodeError } = await supabase.rpc('generate_access_code');
      
      if (accessCodeError) {
        console.error('Error generating access code:', accessCodeError);
        throw accessCodeError;
      }

      const { data: project, error } = await supabase
        .from('projects')
        .insert({
          name: formData.name,
          description: formData.description,
          address: formData.address,
          contractor_id: profile.id, // Explicitly set contractor_id to current user
          access_code: accessCodeResult,
          status: formData.status,
          start_date: formData.startDate || null,
          end_date: formData.endDate || null,
        })
        .select()
        .single();

      if (error) {
        console.error('Error creating project:', error);
        throw error;
      }

      console.log('Project created successfully:', project);

      // Get the generated project code from the trigger
      const { data: codeData, error: codeError } = await supabase
        .from('project_codes')
        .select('code')
        .eq('project_id', project.id)
        .single();

      if (codeError) {
        console.error('Error fetching project code:', codeError);
        throw codeError;
      }

      setProjectCode(codeData.code);
      toast.success('הפרויקט נוצר בהצלחה!');
      onProjectCreated();
      
      // Reset form but keep dialog open to show the code
      setFormData({
        name: '',
        description: '',
        address: '',
        status: 'planning',
        startDate: '',
        endDate: '',
      });
    } catch (error) {
      console.error('Error creating project:', error);
      toast.error('שגיאה ביצירת הפרויקט');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setProjectCode('');
    onOpenChange(false);
  };

  // Reset project code when dialog closes
  useEffect(() => {
    if (!open) {
      setProjectCode('');
      setCopied(false);
    }
  }, [open]);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>
            {projectCode ? 'פרויקט נוצר בהצלחה!' : 'יצירת פרויקט חדש'}
          </DialogTitle>
        </DialogHeader>
        
        {projectCode ? (
          <div className="space-y-4 text-center">
            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
              <h3 className="text-lg font-semibold text-green-800 mb-2">
                קוד הפרויקט שלך
              </h3>
              <div className="flex items-center justify-center gap-2">
                <Badge 
                  variant="secondary" 
                  className="text-2xl font-mono tracking-widest px-4 py-2 bg-white border-2 border-green-300"
                >
                  {projectCode}
                </Badge>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(projectCode)}
                  className="flex items-center gap-1"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'הועתק' : 'העתק'}
                </Button>
              </div>
              <p className="text-sm text-green-700 mt-2">
                שתף קוד זה עם הדיירים כדי שיוכלו להצטרף לפרויקט
              </p>
            </div>
            <Button onClick={handleClose} className="w-full">
              סיום
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">שם הפרויקט</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="הכנס שם פרויקט"
                required
                className="text-right"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">כתובת</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="הכנס כתובת"
                required
                className="text-right"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">תיאור (אופציונלי)</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="תיאור הפרויקט"
                className="text-right"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">סטטוס</Label>
              <Select value={formData.status} onValueChange={(value: any) => setFormData({ ...formData, status: value })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planning">תכנון</SelectItem>
                  <SelectItem value="active">פעיל</SelectItem>
                  <SelectItem value="paused">מושהה</SelectItem>
                  <SelectItem value="completed">הושלם</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startDate">תאריך התחלה</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">תאריך סיום</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button type="button" variant="outline" onClick={handleClose}>
                ביטול
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'יוצר...' : 'צור פרויקט'}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectDialog;
