
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

interface JoinProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectJoined: () => void;
}

const JoinProjectDialog = ({ open, onOpenChange, onProjectJoined }: JoinProjectDialogProps) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    setLoading(true);
    try {
      // First, find the project by access code
      const { data: project, error: projectError } = await supabase
        .from('projects')
        .select('id, name')
        .eq('access_code', accessCode.toUpperCase())
        .single();

      if (projectError || !project) {
        toast.error('קוד גישה לא נמצא');
        return;
      }

      // Check if already joined
      const { data: existing } = await supabase
        .from('project_tenants')
        .select('id')
        .eq('project_id', project.id)
        .eq('tenant_id', profile.id)
        .single();

      if (existing) {
        toast.error('אתה כבר רשום לפרויקט הזה');
        return;
      }

      // Join the project
      const { error } = await supabase
        .from('project_tenants')
        .insert({
          project_id: project.id,
          tenant_id: profile.id,
          unit_number: unitNumber || null,
        });

      if (error) throw error;

      toast.success(`הצטרפת בהצלחה לפרויקט "${project.name}"`);
      onProjectJoined();
      onOpenChange(false);
      setAccessCode('');
      setUnitNumber('');
    } catch (error) {
      console.error('Error joining project:', error);
      toast.error('שגיאה בהצטרפות לפרויקט');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>הצטרפות לפרויקט</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="accessCode">קוד גישה</Label>
            <Input
              id="accessCode"
              value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
              placeholder="XXX-XXX"
              required
              className="text-right font-mono text-center"
              maxLength={7}
            />
            <p className="text-xs text-gray-500">הכנס את קוד הגישה שקיבלת מהקבלן</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="unitNumber">מספר יחידה (אופציונלי)</Label>
            <Input
              id="unitNumber"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              placeholder="דירה 5, חנות 2, וכו'"
              className="text-right"
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'מצטרף...' : 'הצטרף'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default JoinProjectDialog;
