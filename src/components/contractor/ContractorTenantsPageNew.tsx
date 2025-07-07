
import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorTenantData } from '@/hooks/useContractorTenantData';
import { useContractorProjects } from '@/hooks/useContractorProjects';
import { Users } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { Card } from '@/components/ui/card';

// Import the refactored components
import { TenantFilters } from './tenants/TenantFilters';
import { TenantTable } from './tenants/TenantTable';
import { TenantCards } from './tenants/TenantCards';
import { TenantPagination } from './tenants/TenantPagination';

// Import custom hooks
import { useApartmentNumberEdit } from './tenants/hooks/useApartmentNumberEdit';
import { useTenantFilters } from './tenants/hooks/useTenantFilters';
import { useTenantPagination } from './tenants/hooks/useTenantPagination';
import { useDeleteTenant } from '@/hooks/useDeleteTenant';

const ContractorTenantsPageNew: React.FC = () => {
  const { profile } = useAuth();
  const { tenants, stats, isLoading, error, refetch } = useContractorTenantData();
  const { data: allProjects = [] } = useContractorProjects(profile?.id);
  
  const [isFilterDialogOpen, setIsFilterDialogOpen] = useState(false);
  const [deleteTenant, setDeleteTenant] = useState<any>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Use the new delete tenant hook
  const deleteTenantMutation = useDeleteTenant();

  // Use custom hooks
  const {
    editingApartmentNumber,
    apartmentNumberValue,
    isSaving,
    setApartmentNumberValue,
    handleEditApartmentNumber,
    handleSaveApartmentNumber,
    handleCancelEdit,
  } = useApartmentNumberEdit(refetch);

  const {
    tenantSearchTerm,
    setTenantSearchTerm,
    tenantFilterProject,
    setTenantFilterProject,
    tenantSortOrder,
    setTenantSortOrder,
    filteredTenants,
  } = useTenantFilters(tenants);

  const {
    currentPage,
    handlePageChange,
    currentItems: currentTenants,
    totalPages,
  } = useTenantPagination(filteredTenants);

  const handleDeleteTenant = async (tenant: any) => {
    console.log('🔍 ContractorTenantsPageNew - handleDeleteTenant called with tenant:', {
      tenant,
      tenantId: tenant?.id,
      tenantTenantId: tenant?.tenant_id,
      projectId: tenant?.project?.id,
      projectName: tenant?.project?.name,
      fullTenantStructure: JSON.stringify(tenant, null, 2)
    });

    if (tenant && tenant.project?.id && tenant.tenant_id) {
      // Use the correct tenant ID - this should be the actual tenant user ID from auth.users
      const tenantUserId = tenant.tenant_id; // This is the user ID from auth.users via project_tenants table
      
      console.log('🗑️ Preparing to delete tenant with details:', {
        tenantFullName: tenant.tenant?.full_name,
        tenantUserId: tenantUserId,
        projectId: tenant.project.id,
        projectName: tenant.project.name,
        tenantEmail: tenant.tenant?.email
      });
      
      try {
        await deleteTenantMutation.mutateAsync({
          tenantId: tenantUserId,
          projectId: tenant.project.id
        });
        console.log('✅ Tenant deletion completed successfully');
        
        // עדכון מיידי של הרשימה
        await refetch();
        
      } catch (error) {
        console.error('❌ Tenant deletion failed:', error);
      }
    } else {
      console.error('❌ Cannot delete tenant - missing required data:', {
        hasTenant: !!tenant,
        hasProject: !!tenant?.project,
        projectId: tenant?.project?.id,
        tenantId: tenant?.tenant_id,
        missingFields: {
          tenant: !tenant,
          project: !tenant?.project,
          projectId: !tenant?.project?.id,
          tenantId: !tenant?.tenant_id
        }
      });
    }
    setIsDeleteDialogOpen(false);
    setDeleteTenant(null);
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
          
          <TenantFilters
            searchTerm={tenantSearchTerm}
            onSearchChange={setTenantSearchTerm}
            filterProject={tenantFilterProject}
            onFilterProjectChange={setTenantFilterProject}
            sortOrder={tenantSortOrder}
            onSortOrderChange={setTenantSortOrder}
            projects={allProjects}
            isFilterDialogOpen={isFilterDialogOpen}
            setIsFilterDialogOpen={setIsFilterDialogOpen}
          />
        </div>
      </div>

      {/* Success message */}
      {deleteTenantMutation.isSuccess && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
          <div className="flex items-center gap-2 text-green-800">
            <span className="font-medium">✅ הדייר נמחק בהצלחה מהמערכת!</span>
          </div>
        </div>
      )}

      {/* Desktop Table */}
      <TenantTable
        tenants={currentTenants}
        editingApartmentNumber={editingApartmentNumber}
        apartmentNumberValue={apartmentNumberValue}
        isSaving={isSaving}
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        onEditApartmentNumber={handleEditApartmentNumber}
        onSaveApartmentNumber={handleSaveApartmentNumber}
        onCancelEdit={handleCancelEdit}
        onDeleteTenant={handleDeleteTenant}
        setApartmentNumberValue={setApartmentNumberValue}
        setDeleteTenant={setDeleteTenant}
        isDeleting={deleteTenantMutation.isPending}
      />

      {/* Mobile Cards */}
      <TenantCards
        tenants={currentTenants}
        editingApartmentNumber={editingApartmentNumber}
        apartmentNumberValue={apartmentNumberValue}
        isSaving={isSaving}
        isDeleteDialogOpen={isDeleteDialogOpen}
        setIsDeleteDialogOpen={setIsDeleteDialogOpen}
        onEditApartmentNumber={handleEditApartmentNumber}
        onSaveApartmentNumber={handleSaveApartmentNumber}
        onCancelEdit={handleCancelEdit}
        onDeleteTenant={handleDeleteTenant}
        setApartmentNumberValue={setApartmentNumberValue}
        setDeleteTenant={setDeleteTenant}
        isDeleting={deleteTenantMutation.isPending}
      />

      {/* Pagination */}
      <TenantPagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
      />
    </div>
  );
};

export default ContractorTenantsPageNew;

