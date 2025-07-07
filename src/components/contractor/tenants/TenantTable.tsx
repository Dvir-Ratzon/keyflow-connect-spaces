
import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Spinner } from '@/components/ui/spinner';
import {
  Users,
  Trash2,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { TenantWithProjectData } from '@/hooks/contractor/types';
import { DeleteTenantDialog } from './DeleteTenantDialog';

interface TenantTableProps {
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

export const TenantTable: React.FC<TenantTableProps> = ({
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
    console.log('🗑️ TenantTable - Delete button clicked for tenant:', tenant);
    setSelectedTenant(tenant);
    setDeleteTenant(tenant);
    setIsDeleteDialogOpen(true);
  };

  const handleConfirmDelete = (tenant: TenantWithProjectData) => {
    console.log('✅ TenantTable - Confirm delete for tenant:', tenant);
    setDeletingTenantId(tenant.tenant_id);
    
    // קריאה לפונקציית המחיקה
    onDeleteTenant(tenant);
    
    // סגירת הדיאלוג אחרי זמן קצר כדי לראות את האנימציה
    setTimeout(() => {
      setIsDeleteDialogOpen(false);
      setSelectedTenant(null);
      setDeletingTenantId(null);
    }, 1000);
  };

  return (
    <>
      <Card className="hidden md:block border-0 shadow-md">
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            רשימת הדיירים ({tenants.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead className="text-right px-6 py-4">שם מלא</TableHead>
                <TableHead className="text-center px-6 py-4">אימייל</TableHead>
                <TableHead className="text-center px-6 py-4">טלפון</TableHead>
                <TableHead className="text-center px-6 py-4">מס' דירה</TableHead>
                <TableHead className="text-right px-6 py-4">כתובת</TableHead>
                <TableHead className="text-right px-6 py-4">פרויקט</TableHead>
                <TableHead className="text-center px-6 py-4">פעולות</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {tenants.map((tenant, index) => {
                const hasProfile = !!tenant.tenant?.full_name;
                const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
                const isCurrentlyDeleting = deletingTenantId === tenant.tenant_id;
                
                return (
                  <TableRow 
                    key={tenant.id} 
                    className={`
                      hover:bg-gray-50/50 transition-all duration-300
                      ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}
                      ${isCurrentlyDeleting ? 'opacity-50 animate-pulse bg-red-50' : ''}
                    `}
                  > 
                    <TableCell className="text-right px-6 py-4 font-bold">
                      {displayName}
                    </TableCell>
                    <TableCell className="text-center px-6 py-4">
                      {tenant.tenant?.email || 'אין אימייל'}
                    </TableCell>
                    <TableCell className="text-center px-6 py-4">
                      {tenant.tenant?.phone || 'אין מספר'}
                    </TableCell>
                    <TableCell className="text-center px-6 py-4">
                      {editingApartmentNumber === tenant.tenant_id ? (
                        <div className="flex items-center gap-1 justify-center">
                          <Input 
                            value={apartmentNumberValue} 
                            onChange={e => setApartmentNumberValue(e.target.value)} 
                            className="h-8 text-center text-sm w-20" 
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
                        <span className="text-sm text-gray-700 font-medium">
                          {tenant.tenant?.apartment_number || 'לא הוזן'}
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="text-right px-6 py-4 max-w-48 truncate">
                      {tenant.project?.address || 'לא ידוע'}
                    </TableCell>
                    <TableCell className="text-right px-6 py-4 font-semibold">
                      {tenant.project?.name || 'לא ידוע'}
                    </TableCell>
                    <TableCell className="text-center px-6 py-4">
                      <div className="flex items-center justify-center gap-1">
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          title="ערוך מס' דירה" 
                          onClick={() => onEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)} 
                          className="h-8 w-8 p-0 hover:bg-blue-100 text-blue-600"
                          disabled={isCurrentlyDeleting}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          title="מחק דייר" 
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
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      </Card>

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

