
-- First, let's completely disable RLS and drop ALL policies
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- Drop ALL possible policies (even more comprehensive cleanup)
DROP POLICY IF EXISTS "contractor_full_access" ON public.projects;
DROP POLICY IF EXISTS "tenant_view_access" ON public.projects;
DROP POLICY IF EXISTS "admin_full_access" ON public.projects;
DROP POLICY IF EXISTS "Contractors can manage their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view their projects" ON public.projects;
DROP POLICY IF EXISTS "Admins can view all projects" ON public.projects;
DROP POLICY IF EXISTS "Contractors can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view projects they belong to" ON public.projects;
DROP POLICY IF EXISTS "Tenants can view their own projects" ON public.projects;
DROP POLICY IF EXISTS "Contractors can view and manage their own projects" ON public.projects;
DROP POLICY IF EXISTS "System can insert project codes" ON public.projects;

-- Re-create the get_user_role function to be absolutely safe (no recursion)
CREATE OR REPLACE FUNCTION public.get_user_role(user_id uuid)
RETURNS user_role AS $$
BEGIN
  RETURN (SELECT role FROM public.profiles WHERE id = user_id);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Re-enable RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- Create ultra-simple policies with NO function calls that could cause recursion
-- Policy 1: Contractors can manage projects where contractor_id matches their auth.uid()
CREATE POLICY "contractors_own_projects"
ON public.projects
FOR ALL
TO authenticated
USING (contractor_id = auth.uid());

-- Policy 2: Tenants can view projects via direct EXISTS query (no functions)
CREATE POLICY "tenants_view_projects"
ON public.projects
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.project_tenants pt
    WHERE pt.project_id = id AND pt.tenant_id = auth.uid()
  )
);

-- Policy 3: Admins can do everything - using direct profile check (no function calls)
CREATE POLICY "admins_all_projects"
ON public.projects
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);
