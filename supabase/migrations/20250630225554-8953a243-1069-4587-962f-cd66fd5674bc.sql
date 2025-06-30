
-- מוחק את הטריגר הישן אם קיים
DROP TRIGGER IF EXISTS trigger_auto_generate_project_code ON public.projects;

-- יוצר מחדש את הטריגר שיוצר קוד פרויקט אוטומטית
CREATE TRIGGER trigger_auto_generate_project_code
  AFTER INSERT ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_generate_project_code();

-- מוסיף קודי פרויקט לפרויקטים קיימים שאין להם קוד
INSERT INTO public.project_codes (project_id, code, is_active)
SELECT p.id, public.generate_project_code(), TRUE
FROM public.projects p
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_codes pc WHERE pc.project_id = p.id
);

-- מוודא שכל הקודים פעילים
UPDATE public.project_codes SET is_active = TRUE WHERE is_active IS NULL OR is_active = FALSE;
