
export interface TenantProfile {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  apartment_number?: string;
  created_at: string;
}

export interface ProjectInfo {
  id: string;
  name: string;
  address: string;
  contractor_id: string;
}

export interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number?: string;
  joined_at: string;
  tenant: TenantProfile | null;
  project: ProjectInfo | null;
}

export interface ContractorStats {
  totalTenants: number;
  totalProjects: number;
  totalServiceRequests: number;
  totalDocuments: number;
}
