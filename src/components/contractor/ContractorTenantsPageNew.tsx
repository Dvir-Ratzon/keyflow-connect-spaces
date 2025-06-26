import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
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
  Filter
} from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';

interface TenantWithProject {
  id: string;
  tenant_id: string;
  project_id: string;
  joined_at: string;
  unit_number?: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
  } | null;
  project: {
    id: string;
    name: string;
    address: string;
  } | null;
}

const ContractorTenantsPageNew: React.FC = () => {
  const { profile } = useAuth();
  const [tenantSearchTerm, setTenantSearchTerm] = useState('');
  const [tenantFilterProject, setTenantFilterProject] = useState<string>('all');
  const [tenantSortOrder, setTenantSortOrder] = useState<'newest' | 'oldest' | 'name'>('name');
  const [tenantCurrentPage, setTenantCurrentPage] = useState(1);
  const [tenantsPerPage] = useState(8);
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);

  const { data: tenants = [], isLoading, error } = useQuery({
    queryKey: ["contractor-tenants", profile?.id],
    queryFn: async (): Promise<TenantWithProject[]> => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          *,
          tenant:profiles!project_tenants_tenant_id_fkey(
            id,
            full_name,
            email,
            phone
          ),
          project:projects!project_tenants_project_id_fkey(
            id,
            name,
            address
          )
        `)
        .eq('project.contractor_id', profile.id)
        .order('joined_at', { ascending: false });

      if (error) {
        console.error('Error fetching tenants:', error);
        throw error;
      }

      return (data || []).filter(
        (tenantData: any): tenantData is TenantWithProject => 
          tenantData.tenant !== null && tenantData.project !== null
      );
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const { data: projects = [] } = useQuery({
    queryKey: ["contractor-projects-for-filter", profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];
      
      const { data, error } = await supabase
        .from('projects')
        .select('id, name, address')
        .eq('contractor_id', profile.id)
        .order('name');

      if (error) throw error;
      return data || [];
    },
    enabled: !!profile?.id && profile.role === 'contractor',
  });

  const getStatusColorTenant = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100';
      case 'inactive':
        return 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100';
      case 'pending':
        return 'bg-yellow-50 text-yellow-700 border-yellow-200 hover:bg-yellow-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100';
    }
  };

  const getStatusTextTenant = (status: string) => {
    switch (status) {
      case 'active':
        return 'פעיל';
      case 'inactive':
        return 'לא פעיל';
      case 'pending':
        return 'ממתין';
      default:
        return 'פעיל';
    }
  };

  const getStatusIconTenant = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4" />;
      case 'inactive':
        return <X className="w-4 h-4" />;
      case 'pending':
        return <Clock className="w-4 h-4" />;
      default:
        return <CheckCircle className="w-4 h-4" />;
    }
  };

  const filteredTenants = tenants.filter(tenant => {
    const matchesSearch = tenant.tenant?.full_name.toLowerCase().includes(tenantSearchTerm.toLowerCase()) ||
      (tenant.unit_number && tenant.unit_number.toLowerCase().includes(tenantSearchTerm.toLowerCase())) ||
      (tenant.tenant?.email && tenant.tenant.email.toLowerCase().includes(tenantSearchTerm.toLowerCase())) ||
      (tenant.tenant?.phone && tenant.tenant.phone.includes(tenantSearchTerm));
    const matchesProject = tenantFilterProject === 'all' || tenant.project_id === tenantFilterProject;
    return matchesSearch && matchesProject;
  }).sort((a, b) => {
    if (tenantSortOrder === 'name') {
      return (a.tenant?.full_name || '').localeCompare(b.tenant?.full_name || '', 'he');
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

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F9FAFB] p-4 sm:p-6" dir="rtl">
        <div className="max-w-7xl mx-auto space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">הדיירים שלי</h1>
            <p className="text-gray-600 mt-2">רשימת הדיירים בכל הפרויקטים שלך</p>
          </div>
          <Card className="text-center py-12">
            <div className="p-6">
              <p className="text-red-600">שגיאה בטעינת נתוני הדיירים</p>
              <p className="text-gray-500 mt-2">אנא נסה שוב מאוחר יותר</p>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB] p-4 sm:p-6" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="p-4 sm:p-6">
          <div className="mb-6">
            <h2 className="text-2xl sm:text-3xl font-bold text-foreground text-right flex items-center gap-2 sm:gap-3">
              <Users className="w-6 h-6 sm:w-7 sm:h-7 text-blue-600" />
              ניהול דיירים
            </h2>
          </div>

          <div className="flex flex-col md:flex-row gap-3 sm:gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground" />
              <Input
                placeholder="חפש דייר..."
                className="w-full h-10 sm:h-11 pr-10 text-right border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl text-sm bg-white"
                value={tenantSearchTerm}
                onChange={(e) => setTenantSearchTerm(e.target.value)}
                dir="rtl"
              />
            </div>

            {/* Filters and Sort for larger screens */}
            <div className="hidden md:flex gap-4">
              <Select value={tenantFilterProject} onValueChange={setTenantFilterProject}>
                <SelectTrigger className="w-full md:w-48 h-10 sm:h-11 border border-border text-foreground hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm bg-white">
                  <Building className="w-4 h-4 ml-2 text-blue-600" />
                  <SelectValue className="font-medium text-right">
                    {tenantFilterProject === 'all' ? 'כל הפרויקטים' : projects.find(p => p.id === tenantFilterProject)?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="text-right bg-white" dir="rtl">
                  <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="text-right">
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                className="w-full md:w-48 h-10 sm:h-11 border border-border text-foreground hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2 bg-white"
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
                  className="md:hidden w-full h-10 sm:h-11 border border-border text-foreground hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2 bg-white"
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
                    <Select value={tenantFilterProject} onValueChange={setTenantFilterProject}>
                      <SelectTrigger className="col-span-3 h-10 border border-border text-foreground rounded-xl text-sm bg-white">
                        <SelectValue className="font-medium text-right">
                          {tenantFilterProject === 'all' ? 'כל הפרויקטים' : projects.find(p => p.id === tenantFilterProject)?.name}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent className="text-right bg-white" dir="rtl">
                        <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
                        {projects.map((project) => (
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
                      className="col-span-3 h-10 border border-border text-foreground hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2 bg-white"
                      onClick={() => setTenantSortOrder(tenantSortOrder === 'name' ? 'newest' : tenantSortOrder === 'newest' ? 'oldest' : 'name')}
                    >
                      {tenantSortOrder === 'name' ? <User className="w-4 h-4" /> : tenantSortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
                      {tenantSortOrder === 'name' ? 'לפי שם' : tenantSortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
                    </Button>
                  </div>
                </div>
                <DialogFooter>
                  <Button type="button" onClick={() => setIsFilterDialogOpen(false)} className="w-full rounded-xl">סגור</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Table for larger screens */}
          <div className="hidden md:block bg-white rounded-2xl border border-border shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 border-b border-border">
              <div className="grid grid-cols-[0.5fr_1.5fr_1.5fr_1.5fr_1.5fr_2fr] gap-4 p-4 text-right">
                <div className="text-sm font-bold text-foreground text-center">מס׳</div>
                <div className="text-sm font-bold text-foreground text-right">שם ודירה</div>
                <div className="text-sm font-bold text-foreground text-right">מספר טלפון</div>
                <div className="text-sm font-bold text-foreground text-center">פרויקט</div>
                <div className="text-sm font-bold text-foreground text-center">תאריך כניסה</div>
                <div className="text-sm font-bold text-foreground text-center">פעולות</div>
              </div>
            </div>

            <div className="divide-y divide-border">
              {currentTenants.length > 0 ? (
                currentTenants.map((tenant, index) => (
                  <div key={tenant.id} className="grid grid-cols-[0.5fr_1.5fr_1.5fr_1.5fr_1.5fr_2fr] gap-4 p-4 hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50 transition-all duration-300 cursor-pointer">
                    <div className="flex items-center justify-center">
                      <span className="text-sm font-medium text-muted-foreground">
                        {(tenantCurrentPage - 1) * tenantsPerPage + index + 1}
                      </span>
                    </div>

                    <div className="flex items-center">
                      <div className="text-right w-full">
                        <p className="text-sm font-semibold text-foreground text-right">{tenant.tenant?.full_name || 'שם לא זמין'}</p>
                        <p className="text-xs text-muted-foreground text-right">{tenant.unit_number || 'דירה לא צוינה'}</p>
                      </div>
                    </div>

                    <div className="flex items-center">
                      <div className="text-right w-full">
                        {tenant.tenant?.phone ? (
                          <p className="text-sm text-foreground line-clamp-1 text-right">{tenant.tenant.phone}</p>
                        ) : (
                          <p className="text-sm text-muted-foreground text-right">אין טלפון</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                          {tenant.project?.name || 'לא ידוע'}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {tenant.project?.address || ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-sm font-medium text-foreground">
                          {formatDate(tenant.joined_at)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs rounded-lg border-border text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                      >
                        <Eye className="w-3 h-3 ml-1" />
                        צפה
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-3 text-xs rounded-lg border-border text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                      >
                        <Trash2 className="w-3 h-3 ml-1" />
                        מחק
                      </Button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center">
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                      <Users className="w-8 h-8 text-gray-400" />
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-medium text-foreground mb-1">לא נמצאו דיירים</p>
                      <p className="text-sm text-muted-foreground">לא נמצאו דיירים התואמים את החיפוש או הסינון שלך</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Cards for mobile screens */}
          <div className="md:hidden grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentTenants.length > 0 ? (
              currentTenants.map((tenant) => (
                <Card key={tenant.id} className="p-4 border border-border shadow-md rounded-xl flex flex-col gap-3 bg-white">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-foreground">{tenant.tenant?.full_name || 'שם לא זמין'}</h3>
                    <Badge className={`${getStatusColorTenant('active')} border font-medium px-2 py-1 text-xs flex items-center gap-1`}>
                      {getStatusIconTenant('active')}
                      {getStatusTextTenant('active')}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Hash className="w-4 h-4" />
                    <span>{tenant.unit_number || 'דירה לא צוינה'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Building className="w-4 h-4" />
                    <span>{tenant.project?.name || 'לא ידוע'}</span>
                  </div>
                  {tenant.tenant?.phone && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Phone className="w-4 h-4" />
                      <span>{tenant.tenant.phone}</span>
                    </div>
                  )}
                  {tenant.tenant?.email && (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="w-4 h-4" />
                      <span>{tenant.tenant.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays className="w-4 h-4" />
                    <span>תאריך כניסה: {formatDate(tenant.joined_at)}</span>
                  </div>
                  <div className="flex justify-end gap-2 mt-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-xs rounded-lg border-border text-blue-600 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
                    >
                      <Eye className="w-3 h-3 ml-1" />
                      צפה
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 px-3 text-xs rounded-lg border-border text-red-600 hover:bg-red-50 hover:border-red-300 transition-all duration-200"
                    >
                      <Trash2 className="w-3 h-3 ml-1" />
                      מחק
                    </Button>
                  </div>
                </Card>
              ))
            ) : (
              <div className="p-8 text-center col-span-full">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                    <Users className="w-8 h-8 text-gray-400" />
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-medium text-foreground mb-1">לא נמצאו דיירים</p>
                    <p className="text-sm text-muted-foreground">לא נמצאו דיירים התואמים את החיפוש או הסינון שלך</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {filteredTenants.length > tenantsPerPage && (
            <div className="flex justify-center items-center gap-2 mt-8">
              <Button
                variant="outline"
                size="icon"
                onClick={() => paginateTenants(tenantCurrentPage - 1)}
                disabled={tenantCurrentPage === 1}
                className="rounded-full w-9 h-9 sm:w-10 sm:h-10 border-border hover:bg-blue-50 hover:border-blue-300 bg-white"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
              {Array.from({ length: totalTenantPages }, (_, i) => (
                <Button
                  key={i + 1}
                  variant={tenantCurrentPage === i + 1 ? 'default' : 'outline'}
                  size="icon"
                  onClick={() => paginateTenants(i + 1)}
                  className={`rounded-full w-9 h-9 sm:w-10 sm:h-10 text-sm sm:text-lg font-semibold ${tenantCurrentPage === i + 1 ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'border-border text-foreground hover:bg-blue-50 hover:border-blue-300 bg-white'}`}
                >
                  {i + 1}
                </Button>
              ))}
              <Button
                variant="outline"
                size="icon"
                onClick={() => paginateTenants(tenantCurrentPage + 1)}
                disabled={tenantCurrentPage === totalTenantPages}
                className="rounded-full w-9 h-9 sm:w-10 sm:h-10 border-border hover:bg-blue-50 hover:border-blue-300 bg-white"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContractorTenantsPageNew;
