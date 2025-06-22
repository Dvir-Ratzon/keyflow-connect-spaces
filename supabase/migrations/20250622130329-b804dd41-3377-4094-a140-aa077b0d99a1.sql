
-- ✅ שלב 1: ניקוי מוחלט
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- מחיקת כל המדיניות הקיימות
DO $$ 
DECLARE
    policy_name text;
BEGIN
    FOR policy_name IN 
        SELECT p.policyname 
        FROM pg_policies p 
        WHERE p.tablename = 'projects' AND p.schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY %I ON public.projects', policy_name);
    END LOOP;
END $$;

-- מחיקת כל הפונקציות הקשורות
DROP FUNCTION IF EXISTS public.get_user_role CASCADE;
DROP FUNCTION IF EXISTS public.is_contractor CASCADE;
DROP FUNCTION IF EXISTS public.user_role_simple CASCADE;
DROP FUNCTION IF EXISTS public.get_user_contractor_id CASCADE;

-- ✅ שלב 2: יצירת פונקציה חדשה פשוטה ובטוחה
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT
LANGUAGE SQL
SECURITY DEFINER
STABLE
AS $$
  SELECT role::TEXT FROM public.profiles WHERE id = auth.uid() LIMIT 1;
$$;

-- ✅ שלב 3: הפעלת RLS מחדש
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- ✅ שלב 4: מדיניות פשוטה לקבלנים - ללא רקורסיה
CREATE POLICY "contractors_access_own_projects"
ON public.projects
FOR ALL
TO authenticated
USING (
  contractor_id = auth.uid() 
  AND public.get_current_user_role() = 'contractor'
);

-- ✅ שלב 5: מדיניות פשוטה לדיירים - רק קריאה
CREATE POLICY "tenants_view_joined_projects"
ON public.projects
FOR SELECT
TO authenticated
USING (
  public.get_current_user_role() = 'tenant'
  AND EXISTS (
    SELECT 1 FROM public.project_tenants pt 
    WHERE pt.project_id = id AND pt.tenant_id = auth.uid()
  )
);

-- ✅ שלב 6: מדיניות למנהלים - גישה מלאה
CREATE POLICY "admins_full_access"
ON public.projects
FOR ALL
TO authenticated
USING (public.get_current_user_role() = 'admin');
