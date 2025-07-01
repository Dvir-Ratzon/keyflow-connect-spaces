
export interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  joined_at: string;
  tenant: {
    id: string;
    full_name: string;
    email: string;
    phone?: string;
    created_at: string;
  } | null;
  project: {
    id: string;
    name: string;
    address: string;
    contractor_id: string;
  } | null;
}

export interface ContractorStats {
  totalTenants: number;
  totalProjects: number;
  totalServiceRequests: number;
  totalDocuments: number;
}
