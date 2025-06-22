
-- 🔥 Complete nuclear reset of RLS
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tenants DISABLE ROW LEVEL SECURITY;

-- Delete ALL policies from both tables
DO $$ 
DECLARE
    policy_name text;
    table_name text;
BEGIN
    FOR table_name, policy_name IN 
        SELECT p.tablename, p.policyname 
        FROM pg_policies p 
        WHERE p.schemaname = 'public' 
        AND p.tablename IN ('projects', 'project_tenants')
    LOOP
        EXECUTE format('DROP POLICY %I ON public.%I', policy_name, table_name);
    END LOOP;
END $$;

-- 🆕 Enable RLS with ULTRA-SIMPLE policies
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_tenants ENABLE ROW LEVEL SECURITY;

-- ✅ Projects: Only contractors can do everything with their own projects
CREATE POLICY "contractors_full_access"
ON public.projects
FOR ALL
TO authenticated
USING (contractor_id = auth.uid())
WITH CHECK (contractor_id = auth.uid());

-- ✅ Project Tenants: System can insert, users can read their own
CREATE POLICY "project_tenants_system_insert"
ON public.project_tenants
FOR INSERT
TO authenticated
WITH CHECK (true);

CREATE POLICY "project_tenants_read_own"
ON public.project_tenants
FOR SELECT
TO authenticated
USING (tenant_id = auth.uid());

-- ✅ Contractors can read their project tenants
CREATE POLICY "contractors_read_tenants"
ON public.project_tenants
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p 
    WHERE p.id = project_id AND p.contractor_id = auth.uid()
  )
);

-- ✅ Verification: Show all active policies
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('projects', 'project_tenants')
ORDER BY tablename, policyname;
