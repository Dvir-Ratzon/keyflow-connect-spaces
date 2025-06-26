import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Copy, Settings } from 'lucide-react';

interface CreateProjectCodeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  projectId: string;
  onCodeCreated: () => void;
}

const CreateProjectCodeDialog = ({ isOpen, onClose, projectId, onCodeCreated }: CreateProjectCodeDialogProps) => {
  const [description, setDescription] = useState('');
  const [maxTenants, setMaxTenants] = useState(100);
  const [expiresAt, setExpiresAt] = useState('');
  const [isPublic, setIsPublic] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Generate a random project code
  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const { data, error } = await supabase
        .from('project_codes')
        .insert({
          project_id: projectId,
          code: generateCode(),
          description: description.trim() || null,
          max_tenants: maxTenants,
          expires_at: expiresAt || null,
          is_public: isPublic,
        })
        .select()
        .single();

      if (error) throw error;

      toast.success('קוד פרויקט נוצר בהצלחה');
      setDescription('');
      setMaxTenants(100);
      setExpiresAt('');
      setIsPublic(false);
      onCodeCreated();
      onClose();
    } catch (error) {
      console.error('Error creating project code:', error);
      toast.error('שגיאה ביצירת קוד הפרויקט');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMaxTenantsChange = (checked: boolean | 'indeterminate') => {
    setIsPublic(checked === true);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right flex items-center gap-2">
            <Settings className="h-5 w-5" />
            יצירת קוד פרויקט חדש
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="description">תיאור הקוד (אופציונלי)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="תיאור קצר לקוד הפרויקט..."
              className="text-right"
              dir="rtl"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxTenants">מספר דיירים מקסימלי</Label>
            <Input
              id="maxTenants"
              type="number"
              min="1"
              max="1000"
              value={maxTenants}
              onChange={(e) => setMaxTenants(parseInt(e.target.value) || 100)}
              className="text-right"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="expiresAt">תאריך תפוגה (אופציונלי)</Label>
            <Input
              id="expiresAt"
              type="datetime-local"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
          </div>

          <div className="flex items-center space-x-2 space-x-reverse">
            <Checkbox
              id="isPublic"
              checked={isPublic}
              onCheckedChange={handleMaxTenantsChange}
            />
            <Label htmlFor="isPublic" className="text-sm">
              קוד ציבורי (גלוי לכולם)
            </Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? 'יוצר...' : 'צור קוד'}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              ביטול
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateProjectCodeDialog;
