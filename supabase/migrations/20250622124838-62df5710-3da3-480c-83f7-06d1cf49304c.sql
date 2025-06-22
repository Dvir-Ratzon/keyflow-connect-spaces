
-- Drop ALL existing policies on projects table to ensure clean slate
DROP POLICY IF EXISTS "Contractors can manage their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view their projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Contractors can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view projects they belong to" ON public.projects;

-- Create security definer function to get user role from profiles table
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS user_role AS $$
BEGIN
  RETURN (SELECT role FROM public.profiles WHERE id = user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Create security definer function to check if user is contractor
CREATE OR REPLACE FUNCTION public.is_contractor(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND role = 'contractor'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- New RLS policies that don't cause recursion
-- Contractors can view and manage their own projects
CREATE POLICY "Contractors can manage their own projects"
ON public.projects
FOR ALL
USING (contractor_id = auth.uid() AND public.is_contractor(auth.uid()));

-- Tenants can view projects they belong to
CREATE POLICY "Tenants can view their projects"
ON public.projects
FOR SELECT
USING (
  id IN (
    SELECT project_id FROM public.project_tenants 
    WHERE tenant_id = auth.uid()
  )
);

-- Admins can view all projects
CREATE POLICY "Admins can view all projects"
ON public.projects
FOR ALL
USING (public.get_user_role(auth.uid()) = 'admin');
