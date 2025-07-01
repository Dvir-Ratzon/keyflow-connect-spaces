
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { useContractorTenants } from '@/hooks/contractor/useContractorTenants';
import { 
  Users, 
  Mail, 
  Phone, 
  Building2, 
  Calendar, 
  Hash, 
  Search,
  Eye,
  CheckCircle,
  AlertTriangle,
  User
} from 'lucide-react';
import { useState, useMemo } from 'react';

const ContractorTenantsPage = () => {
  const { user } = useAuth();
  const { data: tenants = [], isLoading, error, refetch } = useContractorTenants(user?.id);
  const [searchTerm, setSearchTerm] = useState('');

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  // סינון דיירים לפי חיפוש
  const filteredTenants = useMemo(() => {
    if (!searchTerm) return tenants;
    
    return tenants.filter(tenant => {
      const name = tenant.tenant_profile?.full_name || '';
      const email = tenant.tenant_profile?.email || '';
      const phone = tenant.tenant_profile?.phone || '';
      const unit = tenant.unit_number || '';
      const projectName = tenant.project?.name || '';
      
      return (
        name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        phone.includes(searchTerm) ||
        unit.toLowerCase().includes(searchTerm.toLowerCase()) ||
        projectName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tenant.tenant_id.includes(searchTerm)
      );
    });
  }, [tenants, searchTerm]);

  // סטטיסטיקות
  const stats = useMemo(() => {
    const totalTenants = tenants.length;
    const completedRegistrations = tenants.filter(t => t.tenant_profile?.full_name).length;
    const incompleteRegistrations = totalTenants - completedRegistrations;
    const uniqueProjects = new Set(tenants.map(t => t.project_id)).size;

    return {
      totalTenants,
      completedRegistrations,
      incompleteRegistrations,
      uniqueProjects
    };
  }, [tenants]);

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
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            הדיירים שלי
          </h1>
          <p className="text-gray-600">נהל את כל הדיירים שלך במקום אחד</p>
        </div>
        <Card className="text-center py-12 shadow-sm border border-gray-100">
          <CardContent>
            <div className="text-red-600 mb-4">
              <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
              <p className="font-semibold">שגיאה בטעינת נתוני הדיירים</p>
            </div>
            <p className="text-gray-500 mb-4">אנא נסה שוב מאוחר יותר</p>
            <Button onClick={() => refetch()} variant="outline">
              נסה שוב
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      {/* כותרת וסטטיסטיקות */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              הדיירים שלי
            </h1>
            <p className="text-gray-600 mb-4">נהל את כל הדיירים שלך במקום אחד</p>
            
            {/* סטטיסטיקות מהירות */}
            <div className="flex flex-wrap gap-4 text-sm">
              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg shadow-sm">
                <Users className="h-4 w-4 text-blue-600" />
                <span>סה"כ דיירים: <strong>{stats.totalTenants}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg shadow-sm">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <span>רישום מושלם: <strong>{stats.completedRegistrations}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg shadow-sm">
                <AlertTriangle className="h-4 w-4 text-orange-600" />
                <span>רישום לא מושלם: <strong>{stats.incompleteRegistrations}</strong></span>
              </div>
              <div className="flex items-center gap-2 bg-white px-3 py-1 rounded-lg shadow-sm">
                <Building2 className="h-4 w-4 text-purple-600" />
                <span>פרויקטים: <strong>{stats.uniqueProjects}</strong></span>
              </div>
            </div>
          </div>
          
          {/* חיפוש */}
          <div className="lg:min-w-80">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="חפש דייר, אימייל, טלפון או פרויקט..."
                className="pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>
            <Button
              variant="outline"
              className="mt-2 w-full bg-white hover:bg-gray-50"
              onClick={() => refetch()}
            >
              רענן נתונים
            </Button>
          </div>
        </div>
      </div>

      {/* רשימת דיירים */}
      {filteredTenants.length === 0 ? (
        <Card className="text-center py-12 shadow-sm border border-gray-100">
          <CardContent>
            <div className="text-gray-400 mb-4">
              <Users className="h-16 w-16 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {tenants.length === 0 ? 'אין דיירים רשומים' : 'לא נמצאו תוצאות'}
              </h3>
              <p className="text-gray-500">
                {tenants.length === 0 
                  ? 'כשדיירים יצטרפו לפרויקטים שלך, הם יופיעו כאן'
                  : 'נסה לשנות את מונחי החיפוש'}
              </p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTenants.map((tenant) => {
            const hasProfile = !!tenant.tenant_profile?.full_name;
            const displayName = hasProfile 
              ? tenant.tenant_profile.full_name 
              : 'דייר לא השלים רישום';

            return (
              <Card key={tenant.id} className="hover:shadow-lg transition-shadow border border-gray-200">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <User className="h-5 w-5 text-gray-500" />
                      {displayName}
                    </CardTitle>
                    <Badge 
                      variant={hasProfile ? "default" : "secondary"}
                      className={hasProfile 
                        ? "bg-green-100 text-green-800 hover:bg-green-200" 
                        : "bg-orange-100 text-orange-800 hover:bg-orange-200"
                      }
                    >
                      {hasProfile ? (
                        <><CheckCircle className="h-3 w-3 mr-1" />רישום מושלם</>
                      ) : (
                        <><AlertTriangle className="h-3 w-3 mr-1" />רישום לא מושלם</>
                      )}
                    </Badge>
                  </div>
                  <CardDescription className="text-right">
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      <span className="font-medium">
                        {tenant.project?.name || 'פרויקט לא זמין'}
                      </span>
                    </div>
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {/* פרטי קשר */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Mail className="h-4 w-4 text-gray-500 flex-shrink-0" />
                        <span className="text-gray-600 break-all" dir="ltr">
                          {tenant.tenant_profile?.email || 'אימייל לא זמין'}
                        </span>
                      </div>
                      
                      {tenant.tenant_profile?.phone && (
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          <span className="text-gray-600" dir="ltr">
                            {tenant.tenant_profile.phone}
                          </span>
                        </div>
                      )}
                      
                      {tenant.unit_number && (
                        <div className="flex items-center gap-2 text-sm">
                          <Hash className="h-4 w-4 text-gray-500 flex-shrink-0" />
                          <span className="text-gray-600">יחידה: {tenant.unit_number}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* פרטים נוספים */}
                    <div className="pt-3 border-t border-gray-100 space-y-1">
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">כתובת: </span>
                        {tenant.project?.address || 'כתובת לא זמינה'}
                      </div>
                      <div className="text-sm text-gray-500">
                        <span className="font-medium">תאריך הצטרפות: </span>
                        {formatDate(tenant.joined_at)}
                      </div>
                      {tenant.tenant_profile?.created_at && (
                        <div className="text-sm text-gray-500">
                          <span className="font-medium">תאריך רישום: </span>
                          {formatDate(tenant.tenant_profile.created_at)}
                        </div>
                      )}
                      {!hasProfile && (
                        <div className="text-sm text-orange-600">
                          <span className="font-medium">מזהה דייר: </span>
                          {tenant.tenant_id.slice(0, 8)}...
                        </div>
                      )}
                    </div>
                    
                    {/* כפתורי פעולה */}
                    <div className="pt-3 border-t border-gray-100">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full gap-2 bg-white border-gray-200 text-blue-600 hover:bg-blue-50 hover:border-blue-300"
                      >
                        <Eye className="h-4 w-4" />
                        צפה בפרטים
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ContractorTenantsPage;
