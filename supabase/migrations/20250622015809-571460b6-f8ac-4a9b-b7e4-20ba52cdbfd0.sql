
-- Step 1: Add project_code column to projects table
ALTER TABLE public.projects 
ADD COLUMN IF NOT EXISTS project_code TEXT;

-- Create unique index for project codes
CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_project_code 
ON public.projects(project_code) 
WHERE project_code IS NOT NULL;

-- Step 2: Function to validate project code and return project info
CREATE OR REPLACE FUNCTION public.validate_project_code(code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id
  FROM public.projects p
  WHERE p.access_code = code
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid project code: %', code;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Step 3: Enhanced handle_new_user function to handle tenant project assignment
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  user_role TEXT;
  project_code TEXT;
  project_info RECORD;
BEGIN
  -- Extract role and project code from metadata
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'tenant');
  project_code := NEW.raw_user_meta_data ->> 'project_code';
  
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    user_role::public.user_role
  );
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL THEN
    BEGIN
      -- Validate project code and get project info
      SELECT * INTO project_info 
      FROM public.validate_project_code(project_code);
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (tenant_id, project_id, unit_number)
      VALUES (
        NEW.id,
        project_info.project_id,
        NEW.raw_user_meta_data ->> 'unit_number'
      );
      
    EXCEPTION WHEN OTHERS THEN
      -- Log error but don't block user creation
      RAISE LOG 'Error assigning tenant to project: %', SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- Step 4: Update RLS policies for project_tenants
ALTER TABLE public.project_tenants ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Tenants can view their own project memberships" ON public.project_tenants;
DROP POLICY IF EXISTS "Contractors can view their project tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "Tenants can insert their own project membership" ON public.project_tenants;

-- Tenants can view their own project memberships
CREATE POLICY "Tenants can view their own project memberships" 
ON public.project_tenants
FOR SELECT 
USING (auth.uid() = tenant_id);

-- Contractors can view tenants in their projects
CREATE POLICY "Contractors can view their project tenants" 
ON public.project_tenants
FOR SELECT 
USING (
  project_id IN (
    SELECT id FROM public.projects 
    WHERE contractor_id = auth.uid()
  )
);

-- Allow system to insert tenant project relationships during signup
CREATE POLICY "System can insert tenant project relationships" 
ON public.project_tenants
FOR INSERT 
WITH CHECK (true);

-- Step 5: Update projects RLS for access codes
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Contractors can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view projects they belong to" ON public.projects;

-- Contractors can view and manage their own projects
CREATE POLICY "Contractors can manage their own projects" 
ON public.projects
FOR ALL 
USING (contractor_id = auth.uid());

-- Tenants can view basic info of projects they belong to
CREATE POLICY "Tenants can view their projects" 
ON public.projects
FOR SELECT 
USING (
  id IN (
    SELECT project_id FROM public.project_tenants 
    WHERE tenant_id = auth.uid()
  )
);
