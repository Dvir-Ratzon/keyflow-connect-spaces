
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
  } | null;
}

interface TenantSelectorProps {
  tenants: TenantWithProjectData[];
  selectedTenants: string[];
  onTenantToggle: (tenantId: string) => void;
}

const TenantSelector = ({ tenants, selectedTenants, onTenantToggle }: TenantSelectorProps) => {
  if (tenants.length === 0) return (
    <div className="text-sm text-gray-500 p-4 text-center border border-dashed rounded-md">
      אין דיירים זמינים בפרויקט שנבחר
    </div>
  );

  return (
    <div className="space-y-3">
      <Label>בחר דיירים</Label>
      <div className="max-h-40 overflow-y-auto border rounded-md p-3 space-y-2">
        {tenants.map((tenant) => (
          <div key={tenant.tenant_id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <Checkbox
                id={tenant.tenant_id}
                checked={selectedTenants.includes(tenant.tenant_id)}
                onCheckedChange={() => onTenantToggle(tenant.tenant_id)}
              />
              <Label htmlFor={tenant.tenant_id} className="cursor-pointer">
                {tenant.tenant?.full_name || 'שם לא זמין'}
              </Label>
            </div>
            <div className="flex items-center gap-2">
              {tenant.unit_number && (
                <Badge variant="outline" className="text-xs">
                  יחידה {tenant.unit_number}
                </Badge>
              )}
              <span className="text-xs text-gray-500">{tenant.tenant?.email}</span>
            </div>
          </div>
        ))}
      </div>
      {selectedTenants.length > 0 && (
        <p className="text-sm text-blue-600">
          נבחרו {selectedTenants.length} דיירים
        </p>
      )}
    </div>
  );
};

export default TenantSelector;
