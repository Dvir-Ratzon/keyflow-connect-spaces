
-- ודא שיש מדיניות RLS מתאימה לטבלת projects - אפשר לכל המשתמשים לראות פרויקטים לצורך אימות קוד
DROP POLICY IF EXISTS "Users can view projects for code validation" ON public.projects;
CREATE POLICY "Users can view projects for code validation"
ON public.projects
FOR SELECT
TO authenticated
USING (true);

-- ודא שיש מדיניות RLS מתאימה לטבלת project_codes - אפשר לכל המשתמשים לראות קודים לצורך אימות  
DROP POLICY IF EXISTS "Users can view project codes for validation" ON public.project_codes;
CREATE POLICY "Users can view project codes for validation"
ON public.project_codes
FOR SELECT
TO authenticated
USING (true);

-- בדוק אם יש כבר פרויקטים במערכת
SELECT COUNT(*) as project_count FROM public.projects;
SELECT COUNT(*) as codes_count FROM public.project_codes;
