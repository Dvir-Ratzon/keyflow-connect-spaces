
import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

interface CreateProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectCreated: () => void;
}

const CreateProjectDialog = ({ open, onOpenChange, onProjectCreated }: CreateProjectDialogProps) => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [projectCode, setProjectCode] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    address: '',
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

  const generateAccessCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!profile?.id) {
      toast.error('לא ניתן לזהות את המשתמש');
      return;
    }

    if (profile.role !== 'contractor') {
      toast.error('רק קבלנים יכולים ליצור פרויקטים');
      return;
    }

    setLoading(true);
    
    try {
      console.log('Creating project for contractor:', profile.id);
      
      // Generate unique access code
      const accessCode = generateAccessCode();
      
      // Insert project with access_code
      const { data: projectData, error: projectError } = await supabase
        .from('projects')
        .insert({
          name: formData.name.trim(),
          description: formData.description.trim() || null,
          address: formData.address.trim(),
          contractor_id: profile.id,
          access_code: accessCode,
          status: 'planning',
        })
        .select('id, created_at')
        .single();

      if (projectError) {
        console.error('Error creating project:', projectError);
        throw new Error(`שגיאה ביצירת הפרויקט: ${projectError.message}`);
      }

      console.log('Project created successfully:', projectData);

      // יצירת רשומה בטבלת project_codes לסנכרון
      const { error: codeError } = await supabase
        .from('project_codes')
        .insert({
          project_id: projectData.id,
          code: accessCode,
          is_active: true,
        });

      if (codeError) {
        console.error('Error creating project code:', codeError);
        // ניתן להמשיך גם אם נכשל, כי הקוד קיים בשדה access_code
      } else {
        console.log('Project code created successfully in project_codes table');
      }

      // עדכון React Query Cache עם הפרויקט החדש
      queryClient.invalidateQueries({ queryKey: ["contractor-projects-with-codes", profile.id] });
      
      // עדכון מיידי של ה-cache עם הפרויקט החדש
      queryClient.setQueryData(
        ["contractor-projects-with-codes", profile.id],
        (oldData: any[] = []) => {
          // הכנת אובייקט הפרויקט החדש בפורמט התואם את המבנה בדשבורד
          const newProject = {
            id: projectData.id,
            name: formData.name.trim(),
            description: formData.description.trim() || null,
            address: formData.address.trim(),
            contractor_id: profile.id,
            status: 'planning',
            access_code: accessCode,
            active_code: accessCode,
            code_exists: false,
            created_at: projectData.created_at || new Date().toISOString(),
            updated_at: projectData.created_at || new Date().toISOString(),
            start_date: null,
            end_date: null,
            project_code: null
          };
          
          // החזרת מערך מעודכן עם הפרויקט החדש בתחילתו
          return [newProject, ...oldData];
        }
      );

      // Set the project code for display
      setProjectCode(accessCode);
      
      toast.success('הפרויקט נוצר בהצלחה!');
      onProjectCreated();
      
      // Reset form but keep dialog open to show the code
      setFormData({
        name: '',
        description: '',
        address: '',
      });
      
    } catch (error: any) {
      console.error('Error creating project:', error);
      toast.error(error.message || 'שגיאה ביצירת הפרויקט');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setProjectCode('');
    setCopied(false);
    setFormData({
      name: '',
      description: '',
      address: '',
    });
    onOpenChange(false);
  };

  // Reset state when dialog closes
  useEffect(() => {
    if (!open) {
      setProjectCode('');
      setCopied(false);
      setFormData({
        name: '',
        description: '',
        address: '',
      });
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
              <Label htmlFor="name">שם הפרויקט *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="הכנס שם פרויקט"
                required
                className="text-right"
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">כתובת *</Label>
              <Input
                id="address"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="הכנס כתובת"
                required
                className="text-right"
                disabled={loading}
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
                disabled={loading}
              />
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleClose}
                disabled={loading}
              >
                ביטול
              </Button>
              <Button 
                type="submit" 
                disabled={loading}
                className="min-w-[100px]"
              >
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
