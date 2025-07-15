
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Loader2, User, Mail, Phone, Building, Hash, CheckCircle, AlertCircle } from 'lucide-react';
import { ChangePasswordDialog } from '@/components/dialogs/ChangePasswordDialog';
import { tenantLogger } from '@/utils/logger';

interface ProjectInfo {
  project_id: string;
  project_name: string;
  contractor_name: string;
  unit_number: string | null;
}

export const TenantSettingsPage = () => {
  const { user, profile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [projectInfo, setProjectInfo] = useState<ProjectInfo | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
  });
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      tenantLogger.info('Loading tenant profile data', { 
        profileId: profile.id,
        email: profile.email 
      });
      
      setFormData({
        fullName: profile.full_name || '',
        phone: profile.phone || '',
      });
      
      fetchProjectInfo();
    }
  }, [profile]);

  const fetchProjectInfo = async () => {
    if (!profile?.id) {
      tenantLogger.warn('No profile ID available for fetching project info');
      return;
    }

    try {
      tenantLogger.debug('Fetching project information', { tenantId: profile.id });
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          project_id,
          unit_number,
          project:projects (
            name,
            contractor:profiles!projects_contractor_id_fkey (
              full_name,
              company_name
            )
          )
        `)
        .eq('tenant_id', profile.id)
        .single();

      if (error) {
        tenantLogger.error('Error fetching project info', error);
        return;
      }

      if (data) {
        const projectData: ProjectInfo = {
          project_id: data.project_id,
          project_name: data.project?.name || 'לא זמין',
          contractor_name: data.project?.contractor?.company_name || data.project?.contractor?.full_name || 'לא זמין',
          unit_number: data.unit_number,
        };
        
        tenantLogger.info('Project information loaded successfully', {
          projectId: projectData.project_id,
          projectName: projectData.project_name,
          unitNumber: projectData.unit_number
        });
        
        setProjectInfo(projectData);
      }
    } catch (error) {
      tenantLogger.error('Exception while fetching project info', error);
    }
  };

  const handleUpdateProfile = async () => {
    if (!profile?.id) {
      tenantLogger.warn('No profile ID available for update');
      return;
    }

    setIsLoading(true);
    
    try {
      tenantLogger.info('Updating tenant profile', {
        profileId: profile.id,
        fullName: formData.fullName,
        hasPhone: !!formData.phone
      });

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: formData.fullName,
          phone: formData.phone || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', profile.id);

      if (error) {
        tenantLogger.error('Profile update failed', error);
        throw error;
      }

      tenantLogger.info('Profile updated successfully', { profileId: profile.id });
      toast.success('הפרטים עודכנו בהצלחה');
    } catch (error) {
      tenantLogger.error('Exception during profile update', error);
      toast.error('שגיאה בעדכון הפרטים');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    tenantLogger.debug('Form field changed', { field, hasValue: !!value });
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (!profile) {
    tenantLogger.warn('No profile available, showing loading state');
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl" dir="rtl">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הגדרות חשבון</h1>
          <p className="text-gray-600 mt-2">נהל את הפרטים האישיים והגדרות החשבון שלך</p>
        </div>

        {/* Project Info Card */}
        {projectInfo && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="h-5 w-5" />
                פרטי פרויקט
              </CardTitle>
              <CardDescription>
                המידע על הפרויקט והקבלן שלך
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">שם הפרויקט</Label>
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{projectInfo.project_name}</span>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label className="text-sm font-medium text-gray-700">קבלן</Label>
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-900">{projectInfo.contractor_name}</span>
                  </div>
                </div>
                
                {projectInfo.unit_number && (
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">מספר יחידה</Label>
                    <div className="flex items-center gap-2">
                      <Hash className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-900">{projectInfo.unit_number}</span>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Personal Info Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="h-5 w-5" />
              פרטים אישיים
            </CardTitle>
            <CardDescription>
              עדכן את הפרטים האישיים שלך
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">שם מלא</Label>
                <Input
                  id="fullName"
                  value={formData.fullName}
                  onChange={(e) => handleInputChange('fullName', e.target.value)}
                  placeholder="הזן שם מלא"
                  className="text-right"
                  dir="rtl"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="phone">מספר טלפון</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  placeholder="הזן מספר טלפון"
                  className="text-right"
                  dir="rtl"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>כתובת אימייל</Label>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
                <Mail className="h-4 w-4 text-gray-500" />
                <span className="text-sm text-gray-700">{profile.email}</span>
                <Badge variant="secondary" className="mr-auto">
                  <CheckCircle className="h-3 w-3 ml-1" />
                  מאומת
                </Badge>
              </div>
              <p className="text-xs text-gray-500">
                לשינוי כתובת האימייל, אנא פנה למנהל המערכת
              </p>
            </div>

            <div className="flex justify-start pt-4">
              <Button 
                onClick={handleUpdateProfile}
                disabled={isLoading}
                className="min-w-[120px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin ml-2" />
                    שומר...
                  </>
                ) : (
                  'שמור שינויים'
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Security Settings */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5" />
              אבטחה והתחברות
            </CardTitle>
            <CardDescription>
              נהל את הגדרות האבטחה והסיסמה
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  מומלץ לשנות את הסיסמה מעת לעת כדי לשמור על אבטחת החשבון
                </AlertDescription>
              </Alert>
              
              <div className="flex justify-start">
                <Button 
                  variant="outline"
                  onClick={() => setIsChangePasswordOpen(true)}
                >
                  שנה סיסמה
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <ChangePasswordDialog 
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
};
