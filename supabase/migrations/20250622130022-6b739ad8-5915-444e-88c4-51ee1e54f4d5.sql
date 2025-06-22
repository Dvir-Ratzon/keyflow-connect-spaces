
-- השבתה מוחלטת של RLS כדי לנקות הכל
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- מחיקה של כל המדיניות באופן אגרסיבי
DO $$ 
DECLARE
    policy_name text;
BEGIN
    -- מחיקת כל המדיניות באופן דינמי
    FOR policy_name IN 
        SELECT p.policyname 
        FROM pg_policies p 
        WHERE p.tablename = 'projects' AND p.schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY %I ON public.projects', policy_name);
    END LOOP;
EXCEPTION 
    WHEN OTHERS THEN
        RAISE NOTICE 'Error dropping policies: %', SQLERRM;
END $$;

-- מחיקת כל הפונקציות עם CASCADE
DROP FUNCTION IF EXISTS public.get_user_role CASCADE;
DROP FUNCTION IF EXISTS public.is_contractor CASCADE;
DROP FUNCTION IF EXISTS public.user_role_simple CASCADE;

-- הפעלה מחדש של RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- מדיניות פשוטה ביותר - רק לקבלנים ללא פונקציות
CREATE POLICY "contractors_only"
ON public.projects
FOR ALL
TO authenticated
USING (contractor_id = auth.uid());

-- מדיניות פשוטה לדיירים - ללא תת-שאילתות מורכבות
CREATE POLICY "tenants_read"
ON public.projects
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM public.project_tenants pt 
    WHERE pt.project_id = id AND pt.tenant_id = auth.uid()
  )
);
