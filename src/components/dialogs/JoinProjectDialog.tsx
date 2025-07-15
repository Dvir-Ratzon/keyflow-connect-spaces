
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { AlertTriangle, Info } from 'lucide-react';
import { tenantLogger } from '@/utils/logger';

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
  const [error, setError] = useState<string>('');
  const queryClient = useQueryClient();

  const validateForm = () => {
    if (!profile?.id) {
      setError('שגיאת אימות: לא ניתן לזהות את המשתמש');
      return false;
    }

    if (!accessCode.trim()) {
      setError('יש להזין קוד גישה');
      return false;
    }

    if (accessCode.trim().length !== 6) {
      setError('קוד גישה חייב להכיל 6 תווים בדיוק');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    
    try {
      tenantLogger.info('Attempting to join project with code', { code: accessCode.trim().toUpperCase() });
      
      // Search for active project code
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

      tenantLogger.debug('Project codes search completed', { codeData, codeError });

      if (codeError) {
        tenantLogger.error('Error searching project codes', codeError);
        if (codeError.code === 'PGRST116') {
          throw new Error('שגיאת הרשאות: אין גישה לבדיקת קודי הפרויקט');
        } else {
          throw new Error('שגיאה בחיפוש קוד הפרויקט');
        }
      }

      if (!codeData || !codeData.project) {
        tenantLogger.warn('Project code not found or invalid', { code: accessCode.trim().toUpperCase() });
        throw new Error('קוד גישה לא תקין או לא פעיל');
      }

      // Check if code is expired
      if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
        tenantLogger.warn('Code found but expired', { expiresAt: codeData.expires_at });
        throw new Error('קוד גישה פג תוקף');
      }

      const projectData = codeData.project;
      tenantLogger.info('Project code validated successfully', { projectData });

      // Check if already joined this project
      tenantLogger.debug('Checking tenant project association', { projectId: projectData.id, tenantId: profile.id });
      const { data: existing, error: existingError } = await supabase
        .from('project_tenants')
        .select('id')
        .eq('project_id', projectData.id)
        .eq('tenant_id', profile.id)
        .maybeSingle();

      if (existingError && existingError.code !== 'PGRST116') {
        tenantLogger.error('Error checking existing relationship', existingError);
        throw new Error('שגיאה בבדיקת חברות קיימת בפרויקט');
      }

      tenantLogger.debug('Existing relationship check completed', { existing });

      if (existing) {
        tenantLogger.warn('Tenant already associated with project');
        throw new Error('אתה כבר רשום לפרויקט הזה');
      }

      // Join the project
      tenantLogger.info('Joining project', {
        projectId: projectData.id,
        tenantId: profile.id,
        unitNumber: unitNumber.trim() || null
      });
      
      const { error: joinError } = await supabase
        .from('project_tenants')
        .insert({
          project_id: projectData.id,
          tenant_id: profile.id,
          unit_number: unitNumber.trim() || null,
        });

      if (joinError) {
        tenantLogger.error('Error joining project', joinError);
        if (joinError.code === 'PGRST116') {
          throw new Error('שגיאת הרשאות: אין הרשאה להצטרף לפרויקט');
        } else if (joinError.code === '23505') {
          throw new Error('אתה כבר רשום לפרויקט הזה');
        } else {
          throw new Error(`שגיאה בהצטרפות לפרויקט: ${joinError.message || 'שגיאה לא ידועה'}`);
        }
      }

      tenantLogger.info('Successfully joined project', { projectName: projectData.name });
      toast.success(`הצטרפת בהצלחה לפרויקט "${projectData.name}"`);
      
      // Refresh tenant projects
      await queryClient.invalidateQueries({ queryKey: ["tenant-projects"] });
      
      if (onProjectJoined) {
        onProjectJoined();
      }
      
      // Reset form and close dialog
      setAccessCode('');
      setUnitNumber('');
      setError('');
      onOpenChange(false);
      
    } catch (error: any) {
      tenantLogger.error('Error in join project flow', error);
      const errorMessage = error?.message || 'שגיאה לא צפויה בהצטרפות לפרויקט';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (value.length <= 6) {
      setAccessCode(value);
      if (error) setError(''); // Clear error when user starts typing
    }
  };

  const handleUnitChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUnitNumber(e.target.value);
    if (error) setError('');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[400px]" dir="rtl">
        <DialogHeader>
          <DialogTitle>הצטרפות לפרויקט</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive" className="text-right">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Alert className="text-right">
            <Info className="h-4 w-4" />
            <AlertDescription>
              הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן כדי להצטרף לפרויקט
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label htmlFor="accessCode">קוד גישה *</Label>
            <Input
              id="accessCode"
              value={accessCode}
              onChange={handleCodeChange}
              placeholder="ABC123"
              required
              className="text-center font-mono text-lg tracking-widest"
              maxLength={6}
              disabled={loading}
              dir="ltr"
            />
            <p className="text-xs text-gray-500 text-right">
              קוד גישה בן 6 תווים באותיות ומספרים
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="unitNumber">מספר יחידה (אופציונלי)</Label>
            <Input
              id="unitNumber"
              value={unitNumber}
              onChange={handleUnitChange}
              placeholder="דירה 5, חנות 2, וכו'"
              className="text-right"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 text-right">
              מספר דירה, חנות או יחידה אחרת (לא חובה)
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={loading}
            >
              ביטול
            </Button>
            <Button type="submit" disabled={loading || !accessCode.trim()}>
              {loading ? 'מצטרף...' : 'הצטרף'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default JoinProjectDialog;
