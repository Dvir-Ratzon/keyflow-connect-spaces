
-- Create table for storing multiple files per service request
CREATE TABLE public.service_request_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.service_request_files ENABLE ROW LEVEL SECURITY;

-- RLS policies for service_request_files
-- Tenants can view files for their own service requests
CREATE POLICY "Tenants can view files for their requests"
  ON public.service_request_files
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_files.service_request_id
      AND sr.tenant_id = auth.uid()
    )
  );

-- Contractors can view files for service requests in their projects
CREATE POLICY "Contractors can view files for their project requests"
  ON public.service_request_files
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_files.service_request_id
      AND sr.contractor_id = auth.uid()
    )
  );

-- System can insert files (for service request creation)
CREATE POLICY "System can insert service request files"
  ON public.service_request_files
  FOR INSERT
  WITH CHECK (true);

-- Tenants can insert files for their own service requests
CREATE POLICY "Tenants can insert files for their requests"
  ON public.service_request_files
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_files.service_request_id
      AND sr.tenant_id = auth.uid()
    )
  );

-- Contractors can insert files for service requests in their projects
CREATE POLICY "Contractors can insert files for their project requests"
  ON public.service_request_files
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_files.service_request_id
      AND sr.contractor_id = auth.uid()
    )
  );
