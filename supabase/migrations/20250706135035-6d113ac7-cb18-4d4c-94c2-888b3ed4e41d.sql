
-- Create table for service request response files
CREATE TABLE public.service_request_response_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  response_id UUID NOT NULL REFERENCES public.service_request_responses(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on the new table
ALTER TABLE public.service_request_response_files ENABLE ROW LEVEL SECURITY;

-- Policy for tenants to view files for their service request responses
CREATE POLICY "Tenants can view files for their request responses" 
ON public.service_request_response_files 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM service_request_responses srr
    JOIN service_requests sr ON srr.service_request_id = sr.id
    WHERE srr.id = service_request_response_files.response_id 
    AND sr.tenant_id = auth.uid()
    AND srr.is_tenant_visible = true
  )
);

-- Policy for contractors to view files for their project responses
CREATE POLICY "Contractors can view files for their project responses" 
ON public.service_request_response_files 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM service_request_responses srr
    JOIN service_requests sr ON srr.service_request_id = sr.id
    WHERE srr.id = service_request_response_files.response_id 
    AND sr.contractor_id = auth.uid()
  )
);

-- Policy for users to insert files for their own responses
CREATE POLICY "Users can insert files for their own responses" 
ON public.service_request_response_files 
FOR INSERT 
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM service_request_responses srr
    WHERE srr.id = service_request_response_files.response_id 
    AND srr.user_id = auth.uid()
  )
);

-- Policy for admins to view all files
CREATE POLICY "Admins can view all response files" 
ON public.service_request_response_files 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM profiles p 
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);
