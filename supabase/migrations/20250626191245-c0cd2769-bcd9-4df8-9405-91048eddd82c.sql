
-- Create tenant_documents table
CREATE TABLE public.tenant_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX idx_tenant_documents_tenant_id ON public.tenant_documents(tenant_id);
CREATE INDEX idx_tenant_documents_project_id ON public.tenant_documents(project_id);
CREATE INDEX idx_tenant_documents_created_at ON public.tenant_documents(created_at);

-- Enable Row Level Security
ALTER TABLE public.tenant_documents ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check if user is contractor of project
CREATE OR REPLACE FUNCTION public.is_contractor_of_project(project_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id AND contractor_id = auth.uid()
  );
$$;

-- Create security definer function to check if user is admin
CREATE OR REPLACE FUNCTION public.is_user_admin()
RETURNS BOOLEAN
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- RLS Policies for tenant_documents
-- Policy for tenants to view their own documents
CREATE POLICY "Tenants can view their own documents"
  ON public.tenant_documents
  FOR SELECT
  USING (auth.uid() = tenant_id);

-- Policy for tenants to insert their own documents
CREATE POLICY "Tenants can insert their own documents"
  ON public.tenant_documents
  FOR INSERT
  WITH CHECK (auth.uid() = tenant_id);

-- Policy for tenants to update their own documents
CREATE POLICY "Tenants can update their own documents"
  ON public.tenant_documents
  FOR UPDATE
  USING (auth.uid() = tenant_id);

-- Policy for tenants to delete their own documents
CREATE POLICY "Tenants can delete their own documents"
  ON public.tenant_documents
  FOR DELETE
  USING (auth.uid() = tenant_id);

-- Policy for contractors to view documents of tenants in their projects
CREATE POLICY "Contractors can view documents in their projects"
  ON public.tenant_documents
  FOR SELECT
  USING (public.is_contractor_of_project(project_id));

-- Policy for contractors to insert documents for tenants in their projects
CREATE POLICY "Contractors can insert documents in their projects"
  ON public.tenant_documents
  FOR INSERT
  WITH CHECK (public.is_contractor_of_project(project_id));

-- Policy for contractors to update documents in their projects
CREATE POLICY "Contractors can update documents in their projects"
  ON public.tenant_documents
  FOR UPDATE
  USING (public.is_contractor_of_project(project_id));

-- Policy for contractors to delete documents in their projects
CREATE POLICY "Contractors can delete documents in their projects"
  ON public.tenant_documents
  FOR DELETE
  USING (public.is_contractor_of_project(project_id));

-- Policy for admins to view all documents
CREATE POLICY "Admins can view all documents"
  ON public.tenant_documents
  FOR SELECT
  USING (public.is_user_admin());

-- Policy for admins to insert all documents
CREATE POLICY "Admins can insert all documents"
  ON public.tenant_documents
  FOR INSERT
  WITH CHECK (public.is_user_admin());

-- Policy for admins to update all documents
CREATE POLICY "Admins can update all documents"
  ON public.tenant_documents
  FOR UPDATE
  USING (public.is_user_admin());

-- Policy for admins to delete all documents
CREATE POLICY "Admins can delete all documents"
  ON public.tenant_documents
  FOR DELETE
  USING (public.is_user_admin());

-- Add trigger for automatic updated_at
CREATE TRIGGER tenant_documents_updated_at
  BEFORE UPDATE ON public.tenant_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create documents storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tenant-documents',
  'tenant-documents',
  false,
  10485760, -- 10MB limit
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png', 'image/gif', 'text/plain']
);

-- Storage policies for documents bucket
CREATE POLICY "Authenticated users can upload documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'tenant-documents');

CREATE POLICY "Users can view documents they have access to"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND (
      -- User can see their own documents
      auth.uid()::text = (storage.foldername(name))[1] OR
      -- Contractors can see documents in their projects
      EXISTS (
        SELECT 1 FROM public.tenant_documents td
        JOIN public.projects p ON td.project_id = p.id
        WHERE td.file_url LIKE '%' || name || '%' 
        AND p.contractor_id = auth.uid()
      ) OR
      -- Admins can see all
      EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );

CREATE POLICY "Users can update documents they have access to"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND (
      auth.uid()::text = (storage.foldername(name))[1] OR
      EXISTS (
        SELECT 1 FROM public.tenant_documents td
        JOIN public.projects p ON td.project_id = p.id
        WHERE td.file_url LIKE '%' || name || '%' 
        AND p.contractor_id = auth.uid()
      ) OR
      EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );

CREATE POLICY "Users can delete documents they have access to"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND (
      auth.uid()::text = (storage.foldername(name))[1] OR
      EXISTS (
        SELECT 1 FROM public.tenant_documents td
        JOIN public.projects p ON td.project_id = p.id
        WHERE td.file_url LIKE '%' || name || '%' 
        AND p.contractor_id = auth.uid()
      ) OR
      EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );
