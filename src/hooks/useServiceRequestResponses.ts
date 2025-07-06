
// Re-export the new hooks for backward compatibility
export { useServiceRequestData as useServiceRequestResponses } from './useServiceRequestData';
export { useAddResponse as useAddServiceRequestResponse } from './useAddResponse';
export type { ServiceRequestResponse, ServiceRequestData, ServiceRequestFile, ServiceRequestResponseFile } from '@/types/serviceRequests';
