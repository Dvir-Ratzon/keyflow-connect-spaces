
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
      console.log('DEBUG: Attempting to join project with code:', accessCode.trim().toUpperCase());
      
      let projectData = null;
      
      // ניסיון ראשון - בדיקה מפורטת בטבלת project_codes
      console.log('DEBUG: Searching in project_codes table...');
      
      // קודם בואו נבדוק אם יש בכלל רשומות בטבלה
      const { data: allCodes, error: allCodesError } = await supabase
        .from('project_codes')
        .select('code, is_active, project_id')
        .limit(10);
      
      console.log('DEBUG: Sample codes in project_codes table:', allCodes, 'error:', allCodesError);
      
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

      console.log('DEBUG: project_codes search result:', codeData, 'error:', codeError);

      if (codeData && codeData.project) {
        // בדיקת תוקף הקוד
        if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
          console.log('DEBUG: Code found but expired:', codeData.expires_at);
          toast.error('קוד גישה פג תוקף');
          return;
        }
        
        projectData = codeData.project;
        console.log('DEBUG: Project code found in project_codes table:', projectData);
      } else {
        // נסיון שני - בדיקה מפורטת בטבלת projects
        console.log('DEBUG: Not found in project_codes, searching in projects table...');
        
        // קודם בואו נבדוק אם יש בכלל רשומות בטבלה
        const { data: allProjects, error: allProjectsError } = await supabase
          .from('projects')
          .select('access_code, name')
          .limit(10);
        
        console.log('DEBUG: Sample projects in projects table:', allProjects, 'error:', allProjectsError);
        
        const { data: projectFromAccessCode, error: projectAccessError } = await supabase
          .from('projects')
          .select('id, name, address, contractor_id')
          .eq('access_code', accessCode.trim().toUpperCase())
          .maybeSingle();
          
        console.log('DEBUG: projects search result:', projectFromAccessCode, 'error:', projectAccessError);
          
        if (projectFromAccessCode) {
          projectData = projectFromAccessCode;
          console.log('DEBUG: Project code found in projects table, synchronizing...');
          
          // יצירת רשומה חדשה בטבלת project_codes לסנכרון
          const { error: createCodeError } = await supabase
            .from('project_codes')
            .insert({
              project_id: projectFromAccessCode.id,
              code: accessCode.trim().toUpperCase(),
              is_active: true
            });
          
          if (createCodeError) {
            console.error('DEBUG: Error synchronizing project code:', createCodeError);
            // ניתן להמשיך בכל זאת כי מצאנו פרויקט תקין
          } else {
            console.log('DEBUG: Successfully synchronized project code to project_codes table');
          }
        }
      }

      if (!projectData) {
        console.log('DEBUG: Project code validation failed for code:', accessCode.trim().toUpperCase());
        toast.error('קוד גישה לא תקין או לא פעיל');
        return;
      }

      console.log('DEBUG: Project code validated successfully:', projectData);

      // Check if already joined
      console.log('DEBUG: Checking if tenant is already associated with project:', projectData.id);
      const { data: existing } = await supabase
        .from('project_tenants')
        .select('id')
        .eq('project_id', projectData.id)
        .eq('tenant_id', profile.id)
        .maybeSingle();

      console.log('DEBUG: Existing relationship check:', existing);

      if (existing) {
        console.log('DEBUG: Already associated with this project');
        toast.error('אתה כבר רשום לפרויקט הזה');
        return;
      }

      // Join the project
      console.log('DEBUG: Joining project with data:', {
        project_id: projectData.id,
        tenant_id: profile.id,
        unit_number: unitNumber.trim() || null
      });
      
      const { error } = await supabase
        .from('project_tenants')
        .insert({
          project_id: projectData.id,
          tenant_id: profile.id,
          unit_number: unitNumber.trim() || null,
        });

      if (error) {
        console.error('DEBUG: Error joining project:', error);
        toast.error('שגיאה בהצטרפות לפרויקט');
        return;
      }

      console.log('DEBUG: Successfully joined project');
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
      console.error('DEBUG: Error joining project:', error);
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
