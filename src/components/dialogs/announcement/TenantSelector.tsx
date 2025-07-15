
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Spinner } from '@/components/ui/spinner';
import { uiLogger } from '@/utils/logger';

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
  };
}

interface TenantSelectorProps {
  tenants: TenantWithProjectData[];
  selectedTenants: string[];
  onTenantToggle: (tenantId: string) => void;
  isLoading?: boolean;
}

const TenantSelector = ({ tenants, selectedTenants, onTenantToggle, isLoading }: TenantSelectorProps) => {
  uiLogger.debug('TenantSelector render', { 
    tenantCount: tenants?.length || 0, 
    selectedCount: selectedTenants?.length || 0, 
    isLoading 
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8 space-x-2" dir="rtl">
        <Spinner />
        <span className="text-sm text-gray-600 mr-2">טוען דיירים...</span>
      </div>
    );
  }

  if (!tenants || tenants.length === 0) {
    return (
      <div className="text-sm text-gray-500 p-4 text-center border border-dashed rounded-md" dir="rtl">
        <p className="font-medium mb-1">לא נמצאו דיירים בפרויקט</p>
        <p className="text-xs">ייתכן שעדיין לא נרשמו דיירים לפרויקט זה או שהם לא השלימו את התהליך</p>
      </div>
    );
  }

  return (
    <div className="space-y-3" dir="rtl">
      <Label className="text-right">בחר דיירים ({tenants.length} דיירים זמינים)</Label>
      <div className="max-h-40 overflow-y-auto border rounded-md p-3 space-y-2">
        {tenants.map((tenant) => (
          <div key={tenant.tenant_id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded" dir="rtl">
            <div className="flex items-center gap-3">
              <Checkbox
                id={tenant.tenant_id}
                checked={selectedTenants.includes(tenant.tenant_id)}
                onCheckedChange={() => onTenantToggle(tenant.tenant_id)}
              />
              <Label htmlFor={tenant.tenant_id} className="cursor-pointer text-right">
                {tenant.tenant.full_name}
              </Label>
            </div>
            <div className="flex items-center gap-2">
              {tenant.unit_number && (
                <Badge variant="outline" className="text-xs">
                  יחידה {tenant.unit_number}
                </Badge>
              )}
              <span className="text-xs text-gray-500 text-left" dir="ltr">{tenant.tenant.email}</span>
            </div>
          </div>
        ))}
      </div>
      {selectedTenants.length > 0 && (
        <p className="text-sm text-blue-600 text-right">
          נבחרו {selectedTenants.length} מתוך {tenants.length} דיירים
        </p>
      )}
    </div>
  );
};

export default TenantSelector;
