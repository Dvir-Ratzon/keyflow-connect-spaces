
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
  Building,
  Phone,
  Mail,
  AlertTriangle,
  Trash2,
  Pencil,
  Save,
  X,
  Users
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
}) => {
  return (
    <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
      {tenants.length > 0 ? (
        tenants.map((tenant) => {
          const hasProfile = !!tenant.tenant?.full_name;
          const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
          const isEditing = editingApartmentNumber === tenant.tenant_id;
          
          return (
            <Card key={tenant.id} className="p-4 shadow-sm border border-gray-100 bg-white">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-gray-900">{displayName}</h3>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <span className="font-medium">מספר דירה:</span>
                  {isEditing ? (
                    <div className="flex items-center gap-1 flex-1">
                      <Input
                        value={apartmentNumberValue}
                        onChange={(e) => setApartmentNumberValue(e.target.value)}
                        className="h-7 text-sm flex-1"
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
                    <div className="flex items-center gap-2 flex-1">
                      <span>{tenant.tenant?.apartment_number || 'לא הוזן'}</span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => onEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)}
                        className="h-6 w-6 p-0 hover:bg-blue-100 text-blue-600"
                        title="ערוך מספר דירה"
                        disabled={isSaving}
                      >
                        <Pencil className="w-3 h-3" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Building className="w-4 h-4" />
                  <span>{tenant.project?.name || 'לא ידוע'}</span>
                </div>
                {tenant.tenant?.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4" />
                    <span>{tenant.tenant.phone}</span>
                  </div>
                )}
                {tenant.tenant?.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{tenant.tenant?.email || 'אין אימייל'}</span>
                  </div>
                )}
                {!hasProfile && (
                  <div className="flex items-center gap-2 text-sm text-orange-600">
                    <AlertTriangle className="w-4 h-4" />
                    <span>מזהה: {tenant.tenant_id.slice(0, 8)}...</span>
                  </div>
                )}
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1 bg-white border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-300 shadow-sm transition-all duration-200"
                      onClick={() => { setDeleteTenant(tenant); setIsDeleteDialogOpen(true); }}
                    >
                      <Trash2 className="w-3 h-3" />
                      מחק
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent dir="rtl" className="rounded-xl p-8 bg-white shadow-xl max-w-md w-full text-right">
                    <div className="flex flex-col items-center text-center">
                      <AlertTriangle className="w-12 h-12 text-red-500 mb-4" />
                      <AlertDialogHeader className="mb-2 text-right w-full">
                        <AlertDialogTitle className="text-xl font-bold text-red-700 text-right w-full">האם אתה בטוח?</AlertDialogTitle>
                        <AlertDialogDescription className="text-red-500 text-base mt-2 text-right w-full">
                          האם אתה בטוח שברצונך להסיר את החשבון של הדייר הזה? <br /> פעולה זו אינה הפיכה.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter className="flex-row-reverse gap-2 mt-6 w-full justify-center">
                        <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white font-bold px-6 py-2 rounded-lg">מחק</AlertDialogAction>
                        <AlertDialogCancel className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold px-6 py-2 rounded-lg">בטל</AlertDialogCancel>
                      </AlertDialogFooter>
                    </div>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </Card>
          );
        })
      ) : (
        <div className="p-12 text-center col-span-full">
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
              <Users className="w-8 h-8 text-gray-400" />
            </div>
            <div className="text-center">
              <p className="text-lg font-medium text-gray-900 mb-1">לא נמצאו דיירים</p>
              <p className="text-sm text-gray-500">לא נמצאו דיירים התואמים את החיפוש או הסינון שלך</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
