
export interface TenantProfile {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  created_at: string;
  apartment_number?: string; // Make apartment_number optional
}

export interface ProjectData {
  id: string;
  name: string;
  address: string;
  contractor_id: string;
}

export interface TenantWithProjectData {
  id: string;
  tenant_id: string;
  project_id: string;
  unit_number: string | null;
  joined_at: string;
  tenant: TenantProfile | null;
  project: ProjectData | null;
}

export interface ContractorStats {
  activeTenantsCount: number;
  completedRequestsCount: number;
  pendingRequestsCount: number;
  highPriorityRequestsCount: number;
}
