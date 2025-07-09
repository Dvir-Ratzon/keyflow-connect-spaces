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