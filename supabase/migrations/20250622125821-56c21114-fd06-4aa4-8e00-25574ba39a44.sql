
-- ביטול מוחלט של RLS 
ALTER TABLE public.projects DISABLE ROW LEVEL SECURITY;

-- מחיקת כל המדיניות בכוח
DO $$ 
DECLARE
    policy_record RECORD;
BEGIN
    -- Drop all policies on projects table
    FOR policy_record IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE tablename = 'projects' AND schemaname = 'public'
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || policy_record.policyname || '" ON public.projects';
    END LOOP;
END $$;

-- מחיקת פונקציות עם CASCADE (בכוח)
DROP FUNCTION IF EXISTS public.get_user_role(uuid) CASCADE;
DROP FUNCTION IF EXISTS public.is_contractor(uuid) CASCADE;

-- יצירת פונקציה פשוטה חדשה
CREATE OR REPLACE FUNCTION public.user_role_simple(check_user_id uuid)
RETURNS text AS $$
DECLARE
    user_role_result text;
BEGIN
    SELECT role::text INTO user_role_result 
    FROM public.profiles 
    WHERE id = check_user_id;
    
    RETURN COALESCE(user_role_result, 'tenant');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- הפעלה מחדש של RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;

-- מדיניות פשוטה לקבלנים - גישה מלאה לפרויקטים שלהם
CREATE POLICY "contractor_projects_only"
ON public.projects
FOR ALL
TO authenticated
USING (contractor_id = auth.uid())
WITH CHECK (contractor_id = auth.uid());

-- מדיניות לדיירים - צפייה בלבד
CREATE POLICY "tenant_view_only"
ON public.projects
FOR SELECT
TO authenticated
USING (
  auth.uid() IN (
    SELECT tenant_id 
    FROM public.project_tenants 
    WHERE project_id = projects.id
  )
);

-- מדיניות למנהלים - גישה מלאה
CREATE POLICY "admin_full_access"
ON public.projects
FOR ALL
TO authenticated
USING (
  auth.uid() IN (
    SELECT id 
    FROM public.profiles 
    WHERE role = 'admin'
  )
)
WITH CHECK (
  auth.uid() IN (
    SELECT id 
    FROM public.profiles 
    WHERE role = 'admin'
  )
);
