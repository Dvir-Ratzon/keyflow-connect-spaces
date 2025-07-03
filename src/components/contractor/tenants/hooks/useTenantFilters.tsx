
import { useState, useMemo } from 'react';
import { TenantWithProjectData } from '@/hooks/contractor/types';

export const useTenantFilters = (tenants: TenantWithProjectData[]) => {
  const [tenantSearchTerm, setTenantSearchTerm] = useState('');
  const [tenantFilterProject, setTenantFilterProject] = useState<string>('all');
  const [tenantSortOrder, setTenantSortOrder] = useState<'newest' | 'oldest' | 'name'>('name');

  const filteredTenants = useMemo(() => {
    return tenants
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
  }, [tenants, tenantSearchTerm, tenantFilterProject, tenantSortOrder]);

  return {
    tenantSearchTerm,
    setTenantSearchTerm,
    tenantFilterProject,
    setTenantFilterProject,
    tenantSortOrder,
    setTenantSortOrder,
    filteredTenants,
  };
};
