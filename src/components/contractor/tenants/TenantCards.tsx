import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogAction,
  AlertDialogCancel,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Building2,
  Trash2,
  AlertTriangle,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { TenantWithProjectData } from '@/hooks/contractor/types';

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

  return (
    <div className="md:hidden space-y-4">
      {tenants.map((tenant) => {
        const hasProfile = !!tenant.tenant?.full_name;
        const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
        
        return (
          <Card key={tenant.id} className="p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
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
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    title="מחק דייר" 
                    onClick={() => handleDeleteClick(tenant)} 
                    className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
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

      {/* Delete Confirmation Dialog - Enhanced with better messaging */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent dir="rtl" className="rounded-2xl border-0 shadow-2xl max-w-md w-full">
          <div className="flex flex-col items-center text-center p-6">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <AlertDialogHeader className="text-center space-y-2">
              <AlertDialogTitle className="text-2xl font-bold text-gray-900">
                מחיקת דייר
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-600 text-base leading-relaxed">
                האם אתה בטוח שברצונך למחוק את הדייר{' '}
                <span className="font-semibold text-gray-900">
                  {selectedTenant?.tenant?.full_name || 'הזה'}
                </span>
                ?<br />
                <br />
                <span className="text-red-700 font-medium">
                  פעולה זו תמחק לצמיתות:
                </span>
                <br />
                • את החשבון של הדייר במערכת
                <br />
                • את כל פניות השירות שלו
                <br />
                • את כל ההודעות הקשורות אליו
                <br />
                <br />
                <span className="text-red-800 font-bold">
                  הדייר לא יוכל יותר להיכנס לחשבון שלו!
                </span>
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter className="flex gap-3 mt-6 w-full">
              <AlertDialogCancel asChild>
                <Button
                  variant="outline"
                  className="flex-1 font-medium border-gray-200 hover:bg-gray-50"
                  disabled={isDeleting}
                >
                  ביטול
                </Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button
                  variant="destructive"
                  onClick={handleConfirmDelete}
                  className="flex-1 font-medium bg-red-600 hover:bg-red-700"
                  disabled={isDeleting}
                >
                  {isDeleting ? 'מוחק...' : 'מחק דייר'}
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};
