
-- Add status column to projects table
ALTER TABLE public.projects ADD COLUMN status TEXT DEFAULT 'active';

-- Add completed_at and assigned_to columns to service_requests table  
ALTER TABLE public.service_requests ADD COLUMN completed_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE public.service_requests ADD COLUMN assigned_to UUID REFERENCES public.profiles(id);

-- Add joined_at column to project_tenants (rename created_at to joined_at for clarity)
ALTER TABLE public.project_tenants ADD COLUMN joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW();

-- Create project_codes table for managing project access codes
CREATE TABLE public.project_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  is_active BOOLEAN DEFAULT true,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on project_codes
ALTER TABLE public.project_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policy for project_codes
CREATE POLICY "Contractors can manage their project codes"
  ON public.project_codes FOR ALL
  USING (contractor_id = auth.uid());

-- Add trigger for project_codes updated_at
CREATE TRIGGER update_project_codes_updated_at
  BEFORE UPDATE ON public.project_codes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
