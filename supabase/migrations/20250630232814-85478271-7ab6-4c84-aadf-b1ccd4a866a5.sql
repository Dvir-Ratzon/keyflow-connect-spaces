
-- 1. מחיקת הפונקציה הקיימת
DROP FUNCTION IF EXISTS public.validate_project_code(text);

-- 2. יצירת הפונקציה החדשה עם שם פרויקט
CREATE OR REPLACE FUNCTION public.validate_project_code(code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID, project_name TEXT) AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id, p.name
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(code) 
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', code;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. תיקון מדיניות RLS לטבלת project_codes - אפשר לכולם לקרוא לצורך ולידציה
DROP POLICY IF EXISTS "Users can view project codes for validation" ON public.project_codes;
CREATE POLICY "Users can view project codes for validation"
ON public.project_codes
FOR SELECT
TO public
USING (true);

-- 4. תיקון מדיניות RLS לטבלת projects - אפשר לכולם לקרוא לצורך ולידציה
DROP POLICY IF EXISTS "Users can view projects for code validation" ON public.projects;
CREATE POLICY "Users can view projects for code validation"
ON public.projects
FOR SELECT
TO public
USING (true);

-- 5. וידוא שלכל פרויקט יש קוד פעיל
INSERT INTO public.project_codes (project_id, code, is_active)
SELECT p.id, public.generate_project_code(), TRUE
FROM public.projects p
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_codes pc 
  WHERE pc.project_id = p.id AND pc.is_active = TRUE
);

-- 6. הפעלת כל הקודים הקיימים
UPDATE public.project_codes 
SET is_active = TRUE 
WHERE is_active = FALSE OR is_active IS NULL;

-- 7. בדיקת סטטוס כל הקודים
SELECT 
  p.name as project_name,
  p.contractor_id,
  pc.code,
  pc.is_active,
  pc.expires_at,
  CASE 
    WHEN pc.expires_at IS NULL THEN 'לא פג תוקף'
    WHEN pc.expires_at > now() THEN 'תקף'
    ELSE 'פג תוקף'
  END as status
FROM public.projects p
LEFT JOIN public.project_codes pc ON p.id = pc.project_id
ORDER BY p.created_at DESC;
