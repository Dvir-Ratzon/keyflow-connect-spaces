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
  Users,
  Trash2,
  AlertTriangle,
  Pencil,
  Save,
  X
} from 'lucide-react';
import { TenantWithProjectData } from '@/hooks/contractor/types';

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
              return (
                <TableRow key={tenant.id} className={`hover:bg-gray-50/50 transition-colors ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50/30'}`}> 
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
                      <span className="text-sm text-gray-700 font-medium">{tenant.tenant?.apartment_number || 'לא הוזן'}</span>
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
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Delete Confirmation Dialog - Enhanced with better messaging */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent dir="rtl" className="rounded-2xl border-0 shadow-2xl max-w-md w-full p-6">
          <div className="flex flex-col items-center">
            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
              <AlertTriangle className="w-8 h-8 text-red-500" />
            </div>
            <AlertDialogHeader className="text-right space-y-2">
              <AlertDialogTitle className="text-2xl font-bold text-gray-900 text-right">
                מחיקת דייר
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-600 text-base leading-relaxed text-right">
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
    </Card>
  );
};
