
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Mail, Phone, Building2 } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

interface TenantWithProject {
  id: string;
  tenant_id: string;
  project_id: string;
  joined_at: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
  } | null;
  project: {
    id: string;
    name: string;
    address: string;
  } | null;
}

const ContractorTenantsPage = () => {
  const { profile } = useAuth();

  const { data: tenants = [], isLoading, error } = useQuery({
    queryKey: ["contractor-tenants", profile?.id],
    queryFn: async (): Promise<TenantWithProject[]> => {
      if (!profile?.id) return [];
      
      console.log('Fetching tenants for contractor:', profile.id);
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          *,
          tenant:profiles!project_tenants_tenant_id_fkey(
            id,
            full_name,
            email,
            phone
          ),
          project:projects!project_tenants_project_id_fkey(
            id,
            name,
            address
          )
        `)
        .eq('project.contractor_id', profile.id)
        .order('joined_at', { ascending: false });

      if (error) {
        console.error('Error fetching tenants:', error);
        throw error;
      }

      console.log('Fetched tenants data:', data);
      
      // Filter out entries where tenant or project data is missing
      const validTenants = (data || []).filter(
        (tenantData: any): tenantData is TenantWithProject => 
          tenantData.tenant !== null && tenantData.project !== null
      );
      
      return validTenants;
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6" dir="rtl">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הדיירים שלי</h1>
          <p className="text-gray-600 mt-2">רשימת הדיירים בכל הפרויקטים שלך</p>
        </div>
        <Card className="text-center py-12">
          <CardContent>
            <p className="text-red-600">שגיאה בטעינת נתוני הדיירים</p>
            <p className="text-gray-500 mt-2">אנא נסה שוב מאוחר יותר</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הדיירים שלי</h1>
          <p className="text-gray-600 mt-2">רשימת הדיירים בכל הפרויקטים שלך</p>
        </div>
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5 text-gray-500" />
          <span className="text-lg font-semibold">{tenants.length} דיירים</span>
        </div>
      </div>

      {tenants.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין דיירים רשומים</h3>
            <p className="text-gray-500">כאשר דיירים יצטרפו לפרויקטים שלך, הם יופיעו כאן</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tenants.map((tenantData) => (
            <Card key={tenantData.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{tenantData.tenant?.full_name || 'שם לא זמין'}</CardTitle>
                  <Badge variant="secondary">דייר</Badge>
                </div>
                <CardDescription className="text-right">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    {tenantData.project?.name || 'פרויקט לא זמין'}
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-500" />
                    <span className="text-gray-600" dir="ltr">{tenantData.tenant?.email || 'אימייל לא זמין'}</span>
                  </div>
                  
                  {tenantData.tenant?.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span className="text-gray-600" dir="ltr">{tenantData.tenant.phone}</span>
                    </div>
                  )}
                  
                  <div className="pt-2 border-t text-sm text-gray-500">
                    <div>כתובת: {tenantData.project?.address || 'כתובת לא זמינה'}</div>
                    <div>הצטרף: {formatDate(tenantData.joined_at)}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContractorTenantsPage;
