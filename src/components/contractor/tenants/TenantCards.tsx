
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Trash2,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { TenantWithProjectData } from '@/hooks/contractor/types';
import { DeleteTenantDialog } from './DeleteTenantDialog';

interface TenantCardsProps {
  tenants: TenantWithProjectData[];
  editingApartmentNumber: string | null;
  apartmentNumberValue: string;
  isSaving: boolean;
  isDeleteDialogOpen: boolean;
  setIsDeleteDialogOpen: (open: boolean) => void;
  onEditApartmentNumber: (tenantId: string, currentApartmentNumber: string) => void;
  onSaveApartmentNumber: (tenantId: string) => void;
  onCancelEdit: () => void;
  onDeleteTenant: (tenant: any) => void;
  setApartmentNumberValue: (value: string) => void;
  setDeleteTenant: (tenant: any) => void;
  isDeleting?: boolean;
}

export const TenantCards: React.FC<TenantCardsProps> = React.memo(({
  tenants,
  editingApartmentNumber,
  apartmentNumberValue,
  isSaving,
  isDeleteDialogOpen,
  setIsDeleteDialogOpen,
  onEditApartmentNumber,
  onSaveApartmentNumber,
  onCancelEdit,
  onDeleteTenant,
  setApartmentNumberValue,
  setDeleteTenant,
  isDeleting = false,
}) => {
  const [selectedTenant, setSelectedTenant] = React.useState<any>(null);

  const handleDeleteClick = (tenant: any) => {
    setSelectedTenant(tenant);
    setDeleteTenant(tenant);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedTenant) {
      onDeleteTenant(selectedTenant);
      setSelectedTenant(null);
    }
  };

  const handleDialogClose = (open: boolean) => {
    setIsDeleteDialogOpen(open);
    if (!open) {
      setSelectedTenant(null);
      setDeleteTenant(null);
    }
  };

  return (
    <div className="md:hidden space-y-4">
      {tenants.map((tenant) => {
        const hasProfile = !!tenant.tenant?.full_name;
        const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
        const isBeingDeleted = isDeleting && selectedTenant?.id === tenant.id;
        
        return (
          <Card 
            key={tenant.id} 
            className={`p-4 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-200 ${
              isBeingDeleted ? 'opacity-50 animate-pulse' : ''
            }`}
          >
            <div className="space-y-3">
              {/* Header with name and actions */}
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4 text-gray-400" />
                  <span className="font-bold text-gray-900">{displayName}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    title="ערוך מס' דירה" 
                    onClick={() => onEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)} 
                    className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
                    disabled={isDeleting}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    title="מחק דייר" 
                    onClick={() => handleDeleteClick(tenant)} 
                    className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
                    disabled={isDeleting}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Contact info */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-700">{tenant.tenant?.email || 'אין אימייל'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-700">{tenant.tenant?.phone || 'אין מספר'}</span>
                </div>
              </div>

              {/* Apartment number */}
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-600">מספר דירה:</span>
                {editingApartmentNumber === tenant.tenant_id ? (
                  <div className="flex items-center gap-1">
                    <Input 
                      value={apartmentNumberValue} 
                      onChange={e => setApartmentNumberValue(e.target.value)} 
                      className="h-7 text-sm w-20" 
                      placeholder="מס' דירה" 
                      disabled={isSaving} 
                    />
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={() => onSaveApartmentNumber(tenant.tenant_id)} 
                      className="h-7 w-7 p-0 hover:bg-green-100 text-green-600" 
                      disabled={isSaving}
                    >
                      {isSaving ? <Spinner /> : <Save className="w-3 h-3" />}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      onClick={onCancelEdit} 
                      className="h-7 w-7 p-0 hover:bg-red-100 text-red-600" 
                      disabled={isSaving}
                    >
                      <X className="w-3 h-3" />
                    </Button>
                  </div>
                ) : (
                  <span className="text-sm text-gray-700 font-medium">{tenant.tenant?.apartment_number || 'לא הוזן'}</span>
                )}
              </div>

              {/* Project info */}
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-gray-400" />
                  <span className="text-sm font-semibold text-gray-900">{tenant.project?.name || 'לא ידוע'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span className="text-sm text-gray-700 truncate">{tenant.project?.address || 'לא ידוע'}</span>
                </div>
              </div>
            </div>
          </Card>
        );
      })}

      {/* Enhanced Delete Confirmation Dialog */}
      <DeleteTenantDialog
        open={isDeleteDialogOpen}
        onOpenChange={handleDialogClose}
        onConfirm={handleConfirmDelete}
        tenant={selectedTenant}
        isDeleting={isDeleting}
      />
    </div>
  );
});
TenantCards.displayName = 'TenantCards';
