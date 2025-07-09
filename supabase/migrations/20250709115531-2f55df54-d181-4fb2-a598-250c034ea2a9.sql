
-- Create a separate table for tenant folders
CREATE TABLE public.tenant_folders (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id uuid NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(tenant_id, project_id, name)
);

-- Add Row Level Security (RLS)
ALTER TABLE public.tenant_folders ENABLE ROW LEVEL SECURITY;

-- Create policies for tenant_folders
CREATE POLICY "Tenants can view their own folders" 
  ON public.tenant_folders 
  FOR SELECT 
  USING (auth.uid() = tenant_id);

CREATE POLICY "Tenants can create their own folders" 
  ON public.tenant_folders 
  FOR INSERT 
  WITH CHECK (auth.uid() = tenant_id);

CREATE POLICY "Tenants can update their own folders" 
  ON public.tenant_folders 
  FOR UPDATE 
  USING (auth.uid() = tenant_id);

CREATE POLICY "Tenants can delete their own folders" 
  ON public.tenant_folders 
  FOR DELETE 
  USING (auth.uid() = tenant_id);

CREATE POLICY "Contractors can view folders in their projects" 
  ON public.tenant_folders 
  FOR SELECT 
  USING (is_contractor_of_project(project_id));

-- Create trigger to update updated_at column
CREATE TRIGGER update_tenant_folders_updated_at
  BEFORE UPDATE ON public.tenant_folders
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
