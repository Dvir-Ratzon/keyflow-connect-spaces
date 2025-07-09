
-- Create enhanced tenant_documents table with folder support
CREATE TABLE IF NOT EXISTS public.tenant_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  folder_name TEXT NOT NULL DEFAULT 'מסמכים כלליים',
  title TEXT NOT NULL,
  description TEXT,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  original_filename TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_tenant_documents_tenant_id ON public.tenant_documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_documents_project_id ON public.tenant_documents(project_id);
CREATE INDEX IF NOT EXISTS idx_tenant_documents_folder ON public.tenant_documents(tenant_id, folder_name);
CREATE INDEX IF NOT EXISTS idx_tenant_documents_created_at ON public.tenant_documents(created_at);

-- Enable Row Level Security
ALTER TABLE public.tenant_documents ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Tenants can view their own documents" ON public.tenant_documents;
DROP POLICY IF EXISTS "Tenants can insert their own documents" ON public.tenant_documents;
DROP POLICY IF EXISTS "Tenants can update their own documents" ON public.tenant_documents;
DROP POLICY IF EXISTS "Tenants can delete their own documents" ON public.tenant_documents;
DROP POLICY IF EXISTS "Contractors can view documents in their projects" ON public.tenant_documents;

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

-- Add trigger for automatic updated_at
DROP TRIGGER IF EXISTS tenant_documents_updated_at ON public.tenant_documents;
CREATE TRIGGER tenant_documents_updated_at
  BEFORE UPDATE ON public.tenant_documents
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Update storage policies for tenant-documents bucket
-- Remove existing policies
DROP POLICY IF EXISTS "Authenticated users can upload documents" ON storage.objects;
DROP POLICY IF EXISTS "Users can view documents they have access to" ON storage.objects;
DROP POLICY IF EXISTS "Users can update documents they have access to" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete documents they have access to" ON storage.objects;

-- Create comprehensive storage policies
CREATE POLICY "Tenants can upload documents"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'tenant-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Tenants can view their own documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Contractors can view project documents"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND
    EXISTS (
      SELECT 1 FROM public.tenant_documents td
      JOIN public.projects p ON td.project_id = p.id
      WHERE td.file_url LIKE '%' || name || '%' 
      AND p.contractor_id = auth.uid()
    )
  );

CREATE POLICY "Tenants can update their own documents"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Tenants can delete their own documents"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'tenant-documents' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Ensure tenant-documents bucket exists
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tenant-documents',
  'tenant-documents',
  false,
  10485760, -- 10MB limit
  ARRAY[
    'application/pdf', 
    'application/msword', 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'image/jpeg', 
    'image/png', 
    'image/gif', 
    'image/webp',
    'text/plain'
  ]
) ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
