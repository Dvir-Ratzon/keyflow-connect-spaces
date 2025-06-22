
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';

interface JoinProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onProjectJoined?: () => void;
}

const JoinProjectDialog = ({ open, onOpenChange, onProjectJoined }: JoinProjectDialogProps) => {
  const { profile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [accessCode, setAccessCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const queryClient = useQueryClient();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.id) return;

    if (!accessCode.trim()) {
      toast.error('יש להזין קוד גישה');
      return;
    }

    if (accessCode.trim().length !== 6) {
      toast.error('קוד גישה חייב להכיל 6 תווים');
      return;
    }

    setLoading(true);
    try {
      console.log('Attempting to join project with code:', accessCode);
      
      let projectData = null;
      
      // ניסיון ראשון - בדיקה בטבלת project_codes
      const { data: codeData, error: codeError } = await supabase
        .from('project_codes')
        .select(`
          project_id,
          code,
          is_active,
          expires_at,
          project:project_id(id, name, address, contractor_id)
        `)
        .eq('code', accessCode.trim().toUpperCase())
        .eq('is_active', true)
        .maybeSingle();

      if (codeData && codeData.project) {
        // בדיקת תוקף הקוד
        if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
          toast.error('קוד גישה פג תוקף');
          return;
        }
        
        projectData = codeData.project;
        console.log('Project code found in project_codes table:', projectData);
      } else {
        // נסיון שני - בדיקה בטבלת projects (לתאימות לאחור)
        const { data: projectFromAccessCode, error: projectAccessError } = await supabase
          .from('projects')
          .select('id, name, address, contractor_id')
          .eq('access_code', accessCode.trim().toUpperCase())
          .maybeSingle();
          
        if (projectFromAccessCode) {
          projectData = projectFromAccessCode;
          console.log('Project code found in projects table, synchronizing...');
          
          // יצירת רשומה חדשה בטבלת project_codes לסנכרון
          const { error: createCodeError } = await supabase
            .from('project_codes')
            .insert({
              project_id: projectFromAccessCode.id,
              code: accessCode.trim().toUpperCase(),
              is_active: true
            });
          
          if (createCodeError) {
            console.error('Error synchronizing project code:', createCodeError);
            // ניתן להמשיך בכל זאת כי מצאנו פרויקט תקין
          } else {
            console.log('Successfully synchronized project code to project_codes table');
          }
        }
      }

      if (!projectData) {
        console.error('Project code validation failed for code:', accessCode);
        toast.error('קוד גישה לא תקין או לא פעיל');
        return;
      }

      console.log('Project code validated successfully:', projectData);

      // Check if already joined
      const { data: existing } = await supabase
        .from('project_tenants')
        .select('id')
        .eq('project_id', projectData.id)
        .eq('tenant_id', profile.id)
        .maybeSingle();

      if (existing) {
        toast.error('אתה כבר רשום לפרויקט הזה');
        return;
      }

      // Join the project
      const { error } = await supabase
        .from('project_tenants')
        .insert({
          project_id: projectData.id,
          tenant_id: profile.id,
          unit_number: unitNumber.trim() || null,
        });

      if (error) {
        console.error('Error joining project:', error);
        toast.error('שגיאה בהצטרפות לפרויקט');
        return;
      }

      console.log('Successfully joined project');
      toast.success(`הצטרפת בהצלחה לפרויקט "${projectData.name}"`);
      
      // Refresh the tenant projects query
      queryClient.invalidateQueries({ queryKey: ["tenant-projects"] });
      
      if (onProjectJoined) {
        onProjectJoined();
      }
      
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
              placeholder="הזן את קוד הגישה שקיבלת מהקבלן"
              required
              className="text-right font-mono text-center"
              maxLength={6}
              disabled={loading}
            />
            <p className="text-xs text-gray-500">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="unitNumber">מספר יחידה (אופציונלי)</Label>
            <Input
              id="unitNumber"
              value={unitNumber}
              onChange={(e) => setUnitNumber(e.target.value)}
              placeholder="דירה 5, חנות 2, וכו'"
              className="text-right"
              disabled={loading}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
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
