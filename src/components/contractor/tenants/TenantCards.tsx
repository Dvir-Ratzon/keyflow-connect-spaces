
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import {
  User,
  Mail,
  Phone,
  Building,
  MapPin,
  Pencil,
  Save,
  X,
  Trash2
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

export const TenantCards: React.FC<TenantCardsProps> = ({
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
  const [selectedTenant, setSelectedTenant] = React.useState<TenantWithProjectData | null>(null);
  const [deletingTenantId, setDeletingTenantId] = React.useState<string | null>(null);

  const handleDeleteClick = (tenant: TenantWithProjectData) => {
    console.log('🗑️ TenantCards - Delete button clicked for tenant:', tenant);
    setSelectedTenant(tenant);
    setDeleteTenant(tenant);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = (tenant: TenantWithProjectData) => {
    console.log('✅ TenantCards - Confirm delete for tenant:', tenant);
    setDeletingTenantId(tenant.tenant_id);
    
    // קריאה לפונקציית המחיקה
    onDeleteTenant(tenant);
    
    // סגירת הדיאלוג אחרי זמן קצר
    setTimeout(() => {
      setIsDeleteDialogOpen(false);
      setSelectedTenant(null);
      setDeletingTenantId(null);
    }, 1000);
  };

  return (
    <>
      <div className="block md:hidden space-y-4">
        {tenants.map((tenant) => {
          const hasProfile = !!tenant.tenant?.full_name;
          const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
          const isCurrentlyDeleting = deletingTenantId === tenant.tenant_id;

          return (
            <Card 
              key={tenant.id} 
              className={`
                p-4 shadow-sm border border-gray-200 transition-all duration-300
                ${isCurrentlyDeleting ? 'opacity-50 animate-pulse bg-red-50 border-red-200' : 'hover:shadow-md'}
              `}
            >
              {/* כותרת הכרטיס */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900 text-right">{displayName}</h3>
                    <p className="text-sm text-gray-500">דייר</p>
                  </div>
                </div>
                
                {/* כפתורי פעולה */}
                <div className="flex gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)}
                    className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
                    disabled={isCurrentlyDeleting}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDeleteClick(tenant)}
                    className={`
                      h-8 w-8 p-0 transition-all duration-200
                      ${isCurrentlyDeleting 
                        ? 'bg-red-100 text-red-400 cursor-not-allowed' 
                        : 'hover:bg-red-100 text-red-600 hover:scale-110'
                      }
                    `}
                    disabled={isCurrentlyDeleting}
                  >
                    {isCurrentlyDeleting ? (
                      <Spinner />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </div>

              {/* פרטי הדייר */}
              <div className="space-y-3">
                {/* אימייל */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">{tenant.tenant?.email || 'אין אימייל'}</span>
                  <div className="flex items-center gap-2 text-gray-500">
                    <Mail className="w-4 h-4" />
                    <span className="text-sm">אימייל:</span>
                  </div>
                </div>

                {/* טלפון */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-700">{tenant.tenant?.phone || 'אין מספר'}</span>
                  <div className="flex items-center gap-2 text-gray-500">
                    <Phone className="w-4 h-4" />
                    <span className="text-sm">טלפון:</span>
                  </div>
                </div>

                {/* מספר דירה */}
                <div className="flex items-center justify-between">
                  {editingApartmentNumber === tenant.tenant_id ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={apartmentNumberValue}
                        onChange={e => setApartmentNumberValue(e.target.value)}
                        className="h-8 text-right text-sm w-20"
                        placeholder="מס' דירה"
                        disabled={isSaving}
                      />
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onSaveApartmentNumber(tenant.tenant_id)}
                        className="h-8 w-8 p-0 hover:bg-green-100 text-green-600"
                        disabled={isSaving}
                      >
                        {isSaving ? <Spinner /> : <Save className="w-3 h-3" />}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={onCancelEdit}
                        className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
                        disabled={isSaving}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ) : (
                    <span className="text-gray-700 font-medium">
                      {tenant.tenant?.apartment_number || 'לא הוזן'}
                    </span>
                  )}
                  <div className="flex items-center gap-2 text-gray-500">
                    <Building className="w-4 h-4" />
                    <span className="text-sm">מס' דירה:</span>
                  </div>
                </div>

                {/* פרויקט */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 font-semibold">{tenant.project?.name || 'לא ידוע'}</span>
                  <div className="flex items-center gap-2 text-gray-500">
                    <Building className="w-4 h-4" />
                    <span className="text-sm">פרויקט:</span>
                  </div>
                </div>

                {/* כתובת */}
                <div className="flex items-center justify-between">
                  <span className="text-gray-700 text-sm truncate max-w-48">
                    {tenant.project?.address || 'לא ידוע'}
                  </span>
                  <div className="flex items-center gap-2 text-gray-500">
                    <MapPin className="w-4 h-4" />
                    <span className="text-sm">כתובת:</span>
                  </div>
                </div>
              </div>

              {/* אזהרה במקרה של מחיקה */}
              {isCurrentlyDeleting && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="flex items-center gap-2 text-red-700">
                    <Spinner />
                    <span className="text-sm font-medium">מוחק דייר...</span>
                  </div>
                </div>
              )}
            </Card>
          );
        })}
      </div>

      {/* דיאלוג מחיקה משופר */}
      <DeleteTenantDialog
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        tenant={selectedTenant}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </>
  );
};

