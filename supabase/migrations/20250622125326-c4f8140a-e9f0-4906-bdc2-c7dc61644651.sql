
-- Completely disable RLS temporarily to clear all policies
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- Drop ALL possible policies that might exist (comprehensive cleanup)
DROP POLICY IF EXISTS "Contractors can manage their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view their projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Contractors can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view projects they belong to" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Contractors can view and manage their own projects" ON public.projects;
DROP POLICY IF EXISTS "System can insert project codes" ON public.projects;

-- Re-enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Create completely new, simplified policies that avoid any recursion
-- Policy 1: Contractors can manage projects where they are the contractor
CREATE POLICY "contractor_full_access"
ON public.projects
FOR ALL
TO authenticated
USING (contractor_id = auth.uid());

-- Policy 2: Tenants can view projects they belong to (via project_tenants table)
CREATE POLICY "tenant_view_access"
ON public.projects
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.project_tenants pt
    WHERE pt.project_id = id AND pt.tenant_id = auth.uid()
  )
);

-- Policy 3: Admins can do everything (using security definer function)
CREATE POLICY "admin_full_access"
ON public.projects
FOR ALL
TO authenticated
USING (public.get_user_role(auth.uid()) = 'admin');
