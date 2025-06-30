
-- מוודא שכל הקודים פעילים
UPDATE public.project_codes SET is_active = TRUE WHERE is_active IS NULL OR is_active = FALSE;

-- מוודא שהטריגר עובד כמו שצריך
DROP TRIGGER IF EXISTS trigger_auto_generate_project_code ON public.projects;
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

-- בדיקה שהכל תקין
SELECT pc.code, pc.is_active, p.name, p.contractor_id
FROM public.project_codes pc
JOIN public.projects p ON pc.project_id = p.id
ORDER BY pc.created_at DESC;
