
export interface ServiceRequestResponseFile {
  id: string;
  response_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

export interface ServiceRequestResponse {
  id: string;
  service_request_id: string;
  user_id: string;
  message: string;
  is_internal: boolean;
  is_tenant_visible: boolean;
  created_at: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
  };
  service_request_response_files?: ServiceRequestResponseFile[];
}

export interface ServiceRequestFile {
  id: string;
  service_request_id: string;
  file_name: string;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

export interface ServiceRequestData {
  id: string;
  title: string;
  description: string;
  created_at: string;
  tenant_id: string;
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    role: string;
  };
  service_request_files?: ServiceRequestFile[];
}
