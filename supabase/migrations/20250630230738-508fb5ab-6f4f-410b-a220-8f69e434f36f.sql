
-- בדיקה מה יש בטבלאות
SELECT 'projects' as table_name, count(*) as count FROM public.projects
UNION ALL
SELECT 'project_codes' as table_name, count(*) as count FROM public.project_codes;

-- בדיקה אם יש פרויקטים ללא קודים
SELECT p.id, p.name, p.contractor_id, pc.code
FROM public.projects p
LEFT JOIN public.project_codes pc ON p.id = pc.project_id
WHERE pc.code IS NULL;

-- תיקון הפונקציה שיוצרת קוד פרויקט (ללא contractor_id)
CREATE OR REPLACE FUNCTION public.auto_generate_project_code()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- יצירת קוד פרויקט אוטומטית עבור פרויקט חדש
  INSERT INTO public.project_codes (project_id, code, is_active)
  VALUES (NEW.id, public.generate_project_code(), TRUE);
  
  RETURN NEW;
END;
$$;

-- מחיקה ויצירה מחדש של הטריגר
DROP TRIGGER IF EXISTS trigger_auto_generate_project_code ON public.projects;
CREATE TRIGGER trigger_auto_generate_project_code
  AFTER INSERT ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_generate_project_code();

-- יצירת קודים עבור כל הפרויקטים הקיימים שאין להם קוד (ללא contractor_id)
INSERT INTO public.project_codes (project_id, code, is_active)
SELECT p.id, public.generate_project_code(), TRUE
FROM public.projects p
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_codes pc WHERE pc.project_id = p.id
);

-- הצגת כל הקודים שנוצרו
SELECT pc.code, p.name, p.contractor_id
FROM public.project_codes pc
JOIN public.projects p ON pc.project_id = p.id
WHERE pc.is_active = TRUE;
