
-- 🔥 מחיקה מוחלטת של הכל
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- מחיקת כל המדיניות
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

-- מחיקת הפונקציה הבעייתית
DROP FUNCTION IF EXISTS public.get_current_user_role CASCADE;

-- 🆕 הפעלת RLS עם מדיניות פשוטות בלבד
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- ✅ מדיניות 1: קבלנים - רק INSERT ו-SELECT (ללא פונקציות!)
CREATE POLICY "contractors_can_insert_projects"
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (contractor_id = auth.uid());

CREATE POLICY "contractors_can_select_own_projects"
ON public.projects
FOR SELECT
TO authenticated
USING (contractor_id = auth.uid());

CREATE POLICY "contractors_can_update_own_projects"
ON public.projects
FOR UPDATE
TO authenticated
USING (contractor_id = auth.uid());

-- ✅ מדיניות 2: דיירים - רק SELECT
CREATE POLICY "tenants_can_view_joined_projects"
ON public.projects
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.project_tenants pt 
    WHERE pt.project_id = id AND pt.tenant_id = auth.uid()
  )
);

-- ✅ בדיקה: הצגת כל המדיניות הפעילות
SELECT schemaname, tablename, policyname, cmd, qual, with_check
FROM pg_policies 
WHERE tablename = 'projects' AND schemaname = 'public';
