import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Mail, Phone, Building2, Calendar, Hash } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { useContractorTenantData } from '@/hooks/useContractorTenantData';

const ContractorTenantsPage = () => {
  const { profile } = useAuth();
  const { tenants, stats, isLoading, error } = useContractorTenantData();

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
      {/* Header with enhanced statistics */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">הדיירים שלי</h1>
          <p className="text-gray-600 mt-2">ניהול כל הדיירים המקושרים לפרויקטים שלך</p>
        </div>
        
        {/* Enhanced statistics cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:min-w-96">
          <div className="bg-gradient-to-br from-blue-50 to-cyan-50 p-4 rounded-lg border">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              <div>
                <p className="text-sm text-blue-600 font-medium">דיירים</p>
                <p className="text-xl font-bold text-blue-800">{stats.activeTenantsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-4 rounded-lg border">
            <div className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm text-green-600 font-medium">פניות הושלמו</p>
                <p className="text-xl font-bold text-green-800">{stats.completedRequestsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-purple-50 to-violet-50 p-4 rounded-lg border">
            <div className="flex items-center gap-2">
              <Hash className="h-5 w-5 text-purple-600" />
              <div>
                <p className="text-sm text-purple-600 font-medium">פניות ממתינות</p>
                <p className="text-xl font-bold text-purple-800">{stats.pendingRequestsCount}</p>
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-br from-orange-50 to-red-50 p-4 rounded-lg border">
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm text-orange-600 font-medium">עדיפות גבוהה</p>
                <p className="text-xl font-bold text-orange-800">{stats.highPriorityRequestsCount}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {tenants.length === 0 ? (
        <Card className="text-center py-12">
          <CardContent>
            <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">אין דיירים רשומים</h3>
            <p className="text-gray-500">כאשר דיירים יצטרפו לפרויקטים שלך עם קודי הגישה, הם יופיעו כאן</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {tenants.map((tenantData) => (
            <Card key={tenantData.id} className="hover:shadow-lg transition-shadow border border-gray-200">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{tenantData.tenant?.full_name || 'שם לא זמין'}</CardTitle>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">דייר פעיל</Badge>
                </div>
                <CardDescription className="text-right">
                  <div className="flex items-center gap-2">
                    <Building2 className="h-4 w-4" />
                    <span className="font-medium">{tenantData.project?.name || 'פרויקט לא זמין'}</span>
                  </div>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-500 flex-shrink-0" />
                    <span className="text-gray-600 break-all" dir="ltr">{tenantData.tenant?.email || 'אימייל לא זמין'}</span>
                  </div>
                  
                  {tenantData.tenant?.phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-gray-600" dir="ltr">{tenantData.tenant.phone}</span>
                    </div>
                  )}
                  
                  {tenantData.tenant?.apartment_number && (
                    <div className="flex items-center gap-2 text-sm">
                      <Hash className="h-4 w-4 text-gray-500 flex-shrink-0" />
                      <span className="text-gray-600">יחידה: {tenantData.tenant.apartment_number}</span>
                    </div>
                  )}
                  
                  <div className="pt-3 border-t border-gray-100 space-y-1">
                    <div className="text-sm text-gray-500">
                      <span className="font-medium">כתובת: </span>
                      {tenantData.project?.address || 'כתובת לא זמינה'}
                    </div>
                    <div className="text-sm text-gray-500">
                      <span className="font-medium">הצטרף: </span>
                      {formatDate(tenantData.joined_at)}
                    </div>
                    {tenantData.tenant?.created_at && (
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">נרשם: </span>
                        {formatDate(tenantData.tenant.created_at)}
                      </div>
                    )}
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
