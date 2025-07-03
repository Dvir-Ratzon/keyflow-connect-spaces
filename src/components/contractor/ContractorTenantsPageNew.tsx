import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorTenantData } from '@/hooks/useContractorTenantData';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Users,
  Search,
  Eye,
  Trash2,
  ChevronLeft,
  ChevronRight,
  User,
  Hash,
  CalendarDays,
  Building,
  Mail,
  Phone,
  X,
  CheckCircle,
  Clock,
  AlertCircle,
  ArrowUpNarrowWide,
  ArrowDownNarrowWide,
  Filter,
  AlertTriangle,
  Pencil,
  Save
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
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
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ContractorTenantsPageNew: React.FC = () => {
  const { profile } = useAuth();
  const { tenants, stats, isLoading, error, refetch } = useContractorTenantData();
  const { data: allProjects = [] } = useContractorProjects(profile?.id);
  
  const [tenantSearchTerm, setTenantSearchTerm] = useState('');
  const [tenantFilterProject, setTenantFilterProject] = useState<string>('all');
  const [tenantSortOrder, setTenantSortOrder] = useState<'newest' | 'oldest' | 'name'>('name');
  const [tenantCurrentPage, setTenantCurrentPage] = useState(1);
  const [tenantsPerPage] = useState(8);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [deleteTenant, setDeleteTenant] = useState(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editingApartmentNumber, setEditingApartmentNumber] = useState<string | null>(null);
  const [apartmentNumberValue, setApartmentNumberValue] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const getStatusColorTenant = (hasProfile: boolean) => {
    if (hasProfile) {
      return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
    } else {
      return 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100';
    }
  };

  const getStatusTextTenant = (hasProfile: boolean) => {
    return hasProfile ? 'רישום מושלם' : 'רישום לא מושלם';
  };

  const getStatusIconTenant = (hasProfile: boolean) => {
    return hasProfile ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />;
  };

  const handleEditApartmentNumber = (tenantId: string, currentApartmentNumber: string) => {
    setEditingApartmentNumber(tenantId);
    setApartmentNumberValue(currentApartmentNumber || '');
  };

  const handleSaveApartmentNumber = async (tenantId: string) => {
    if (isSaving) return;
    
    setIsSaving(true);
    try {
      console.log('Saving apartment number:', apartmentNumberValue, 'for tenant:', tenantId);
      
      // Optimistic update - update local state immediately
      const optimisticUpdate = tenants.map(tenant => {
        if (tenant.tenant_id === tenantId && tenant.tenant) {
          return {
            ...tenant,
            tenant: {
              ...tenant.tenant,
              apartment_number: apartmentNumberValue.trim() || undefined
            }
          };
        }
        return tenant;
      });

      // Call the RPC function
      const { error } = await supabase
        .rpc('update_tenant_apartment_number', {
          tenant_id: tenantId,
          new_apartment_number: apartmentNumberValue.trim() || null
        });

      if (error) {
        console.error('RPC Error updating apartment number:', error);
        throw error;
      }

      console.log('Successfully updated apartment number via RPC');
      toast.success('מספר הדירה עודכן בהצלחה');
      setEditingApartmentNumber(null);
      setApartmentNumberValue('');
      
      // Force refresh the data to ensure consistency
      await refetch();
    } catch (error) {
      console.error('Error updating apartment number:', error);
      toast.error('שגיאה בעדכון מספר הדירה');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setEditingApartmentNumber(null);
    setApartmentNumberValue('');
  };

  // Filter and sort tenants
  const filteredTenants = tenants
    .filter(tenant => {
      const displayName = tenant.tenant?.full_name || 'דייר לא השלים רישום';
      const matchesSearch = displayName.toLowerCase().includes(tenantSearchTerm.toLowerCase()) ||
        (tenant.tenant?.apartment_number && tenant.tenant.apartment_number.toLowerCase().includes(tenantSearchTerm.toLowerCase())) ||
        (tenant.tenant?.email && tenant.tenant.email.toLowerCase().includes(tenantSearchTerm.toLowerCase())) ||
        (tenant.tenant?.phone && tenant.tenant.phone.includes(tenantSearchTerm)) ||
        tenant.tenant_id.includes(tenantSearchTerm);
      
      const matchesProject = tenantFilterProject === 'all' || tenant.project_id === tenantFilterProject;
      return matchesSearch && matchesProject;
    })
    .sort((a, b) => {
      if (tenantSortOrder === 'name') {
        const nameA = a.tenant?.full_name || 'דייר לא השלים רישום';
        const nameB = b.tenant?.full_name || 'דייר לא השלים רישום';
        return nameA.localeCompare(nameB, 'he');
      }
      const dateA = new Date(a.joined_at).getTime();
      const dateB = new Date(b.joined_at).getTime();
      return tenantSortOrder === 'newest' ? dateB - dateA : dateA - dateB;
    });

  const indexOfLastTenant = tenantCurrentPage * tenantsPerPage;
  const indexOfFirstTenant = indexOfLastTenant - tenantsPerPage;
  const currentTenants = filteredTenants.slice(indexOfFirstTenant, indexOfLastTenant);
  const totalTenantPages = Math.ceil(filteredTenants.length / tenantsPerPage);

  const paginateTenants = (pageNumber: number) => setTenantCurrentPage(pageNumber);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("he-IL", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).format(date);
  };

  function handleDeleteTenant(tenant) {
    // כאן יש לממש מחיקת דייר בשרת
    setIsDeleteDialogOpen(false);
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 max-w-7xl mx-auto space-y-6" dir="rtl">
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Users className="h-8 w-8 text-blue-600" />
            הדיירים שלי
          </h1>
          <p className="text-gray-600">נהל את כל הדיירים שלך במקום אחד</p>
        </div>
        <Card className="text-center py-12 shadow-sm border border-gray-100">
          <div className="p-6">
            <p className="text-red-600">שגיאה בטעינת נתוני הדיירים</p>
            <p className="text-gray-500 mt-2">אנא נסה שוב מאוחר יותר</p>
          </div>
        </Card>
      </div>
    );
  }

  // Count completed vs incomplete registrations
  const completedRegistrations = tenants.filter(t => t.tenant?.full_name).length;
  const incompleteRegistrations = tenants.length - completedRegistrations;

  return (
    <div dir="rtl" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
              <Users className="h-8 w-8 text-blue-600" />
              הדיירים שלי
            </h1>
            <p className="text-gray-600">נהל את כל הדיירים שלך במקום אחד</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="חפש דייר או מזהה..."
                className="pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right"
                value={tenantSearchTerm}
                onChange={(e) => setTenantSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>

            {/* Filters and Sort for larger screens */}
            <div className="hidden md:flex gap-3">
              <Select value={tenantFilterProject} onValueChange={setTenantFilterProject} dir="rtl">
                <SelectTrigger className="w-48 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 flex-row-reverse text-right justify-end">
                  <SelectValue className="text-right">
                    {tenantFilterProject === 'all' ? 'כל הפרויקטים' : allProjects.find(p => p.id === tenantFilterProject)?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="text-right bg-white" dir="rtl">
                  <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
                  {allProjects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="text-right">
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="gap-2 bg-white border-gray-200 hover:bg-gray-50 shadow-md transition-all duration-200 hover:shadow-lg"
                onClick={() => setTenantSortOrder(tenantSortOrder === 'name' ? 'newest' : tenantSortOrder === 'newest' ? 'oldest' : 'name')}
              >
                {tenantSortOrder === 'name' ? <User className="w-4 h-4" /> : tenantSortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
                {tenantSortOrder === 'name' ? 'לפי שם' : tenantSortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
              </Button>
            </div>

            {/* Filter and Sort button for mobile */}
            <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="md:hidden gap-2 bg-white border-gray-200 hover:bg-gray-50 shadow-md transition-all duration-200 hover:shadow-lg"
                >
                  <Filter className="w-4 h-4" />
                  סינון ומיון
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px] rounded-xl bg-white" dir="rtl">
                <DialogHeader>
                  <DialogTitle className="text-right">סינון ומיון דיירים</DialogTitle>
                  <DialogDescription className="text-right">
                    בחר אפשרויות סינון ומיון עבור רשימת הדיירים.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="project" className="text-right col-span-1">פרויקט</Label>
                    <Select value={tenantFilterProject} onValueChange={setTenantFilterProject} dir="rtl">
                      <SelectTrigger className="w-48 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 flex-row-reverse text-right justify-end">
                        <SelectValue className="text-right">
                          {tenantFilterProject === 'all' ? 'כל הפרויקטים' : allProjects.find(p => p.id === tenantFilterProject)?.name}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="text-right bg-white" dir="rtl">
                        <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
                        {allProjects.map((project) => (
                          <SelectItem key={project.id} value={project.id} className="text-right">
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-4 items-center gap-4">
                    <Label htmlFor="sort" className="text-right col-span-1">מיון</Label>
                    <Button
                      variant="outline"
                      className="col-span-3 gap-2 bg-white border-gray-200 hover:bg-gray-50"
                      onClick={() => setTenantSortOrder(tenantSortOrder === 'name' ? 'newest' : tenantSortOrder === 'newest' ? 'oldest' : 'name')}
                    >
                      {tenantSortOrder === 'name' ? <User className="w-4 h-4" /> : tenantSortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
                      {tenantSortOrder === 'name' ? 'לפי שם' : tenantSortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" onClick={() => setIsFilterDialogOpen(false)} className="w-full">סגור</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </div>

      {/* Improved Table for larger screens with better column spacing */}
      <div className="hidden md:block bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-l from-gray-50 to-blue-50 border-b border-gray-100">
          <div className="grid grid-cols-[40px_140px_80px_140px_1.5fr_2fr_90px] p-0 text-right">
            <div className="text-sm font-bold text-gray-900 text-center px-4 py-2">מס׳</div>
            <div className="text-sm font-bold text-gray-900 text-right px-4 py-2">שם מלא</div>
            <div className="text-sm font-bold text-gray-900 text-center px-4 py-2 min-w-[80px]">מס' דירה</div>
            <div className="text-sm font-bold text-gray-900 text-center px-4 py-2">מספר טלפון</div>
            <div className="text-sm font-bold text-gray-900 text-right px-4 py-2">פרויקט</div>
            <div className="text-sm font-bold text-gray-900 text-right px-4 py-2">אימייל</div>
            <div className="text-sm font-bold text-gray-900 text-center px-4 py-2">פעולות</div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {currentTenants.length > 0 ? (
            currentTenants.map((tenant, index) => {
              const hasProfile = !!tenant.tenant?.full_name;
              const displayName = hasProfile ? tenant.tenant.full_name : 'דייר לא השלים רישום';
              const isEditing = editingApartmentNumber === tenant.tenant_id;
              
              return (
                <div key={tenant.id} className="grid grid-cols-[40px_140px_80px_140px_1.5fr_2fr_90px] hover:bg-gray-50 transition-colors items-center">
                  <div className="flex items-center justify-center text-center px-4 py-2">
                    <span className="text-sm font-medium text-gray-600">
                      {(tenantCurrentPage - 1) * tenantsPerPage + index + 1}
                    </span>
                  </div>
                  <div className="flex items-center text-right px-4 py-2">
                    <div className="w-full">
                      <p className="text-sm font-semibold text-gray-900 text-right truncate" title={displayName}>
                        {displayName}
                      </p>
                      {!hasProfile && (
                        <p className="text-xs text-orange-600 text-right mt-1 truncate">מזהה: {tenant.tenant_id.slice(0, 8)}...</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center justify-center min-w-[80px] px-4 py-2">
                    {isEditing ? (
                      <div className="flex items-center gap-1 w-full">
                        <Input
                          value={apartmentNumberValue}
                          onChange={(e) => setApartmentNumberValue(e.target.value)}
                          className="h-8 text-center text-sm"
                          placeholder="מס' דירה"
                          disabled={isSaving}
                        />
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleSaveApartmentNumber(tenant.tenant_id)}
                          className="h-8 w-8 p-0 hover:bg-green-100 text-green-600"
                          disabled={isSaving}
                        >
                          {isSaving ? <Spinner /> : <Save className="w-3 h-3" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
                          className="h-8 w-8 p-0 hover:bg-red-100 text-red-600"
                          disabled={isSaving}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 w-full justify-center">
                        <span className="text-sm text-gray-700 min-w-[50px] text-center">
                          {tenant.tenant?.apartment_number || 'לא הוזן'}
                        </span>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)}
                          className="h-6 w-6 p-0 hover:bg-blue-100 text-blue-600"
                          title="ערוך מספר דירה"
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center justify-center px-4 py-2">
                    <div className="text-center truncate" title={tenant.tenant?.phone || 'אין מספר טלפון'}>
                      {tenant.tenant?.phone ? (
                        <p className="text-sm text-gray-900">{tenant.tenant.phone}</p>
                      ) : (
                        <p className="text-sm text-gray-500">אין מספר טלפון</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center text-right px-4 py-2">
                    <div className="truncate" title={tenant.project?.name || 'לא ידוע'}>
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {tenant.project?.name || 'לא ידוע'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {tenant.project?.address || ''}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center text-right px-4 py-2">
                    <div className="w-full px-2 truncate" title={tenant.tenant?.email || 'אין אימייל'}>
                      <p className="text-sm text-gray-900 text-right break-words truncate" 
                         style={{ wordBreak: 'break-all', lineHeight: '1.3' }}
                         >
                        {tenant.tenant?.email || 'אין אימייל'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-center gap-1 px-4 py-2">
                    <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 bg-white border-gray-200 text-red-600 hover:bg-red-50 hover:border-red-300 shadow-sm transition-all duration-200 h-8 px-2"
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
                </div>
              );
            })
          ) : (
            <div className="p-12 text-center">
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
      </div>

      {/* Cards for mobile screens - similar updates */}
      <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
        {currentTenants.length > 0 ? (
          currentTenants.map((tenant) => {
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
                    <Hash className="w-4 h-4" />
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
                          onClick={() => handleSaveApartmentNumber(tenant.tenant_id)}
                          className="h-7 w-7 p-0 hover:bg-green-100 text-green-600"
                          disabled={isSaving}
                        >
                          {isSaving ? <Spinner /> : <Save className="w-3 h-3" />}
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={handleCancelEdit}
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
                          onClick={() => handleEditApartmentNumber(tenant.tenant_id, tenant.tenant?.apartment_number)}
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

      {/* Pagination */}
      {filteredTenants.length > tenantsPerPage && (
        <div className="flex justify-center items-center gap-2 mt-8">
          <Button
            variant="outline"
            size="icon"
            onClick={() => paginateTenants(tenantCurrentPage - 1)}
            disabled={tenantCurrentPage === 1}
            className="rounded-full w-10 h-10 bg-white border-gray-200 hover:bg-gray-50 shadow-sm"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
          {Array.from({ length: totalTenantPages }, (_, i) => (
            <Button
              key={i + 1}
              variant={tenantCurrentPage === i + 1 ? 'default' : 'outline'}
              size="icon"
              onClick={() => paginateTenants(i + 1)}
              className={`rounded-full w-10 h-10 text-lg font-semibold ${
                tenantCurrentPage === i + 1 
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' 
                  : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50 shadow-sm'
              }`}
            >
              {i + 1}
            </Button>
          ))}
          <Button
            variant="outline"
            size="icon"
            onClick={() => paginateTenants(tenantCurrentPage + 1)}
            disabled={tenantCurrentPage === totalTenantPages}
            className="rounded-full w-10 h-10 bg-white border-gray-200 hover:bg-gray-50 shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
        </div>
      )}
    </div>
  );
};

export default ContractorTenantsPageNew;
