
-- הוספת מדיניות RLS למחיקת פרויקטים - רק קבלנים יכולים למחוק את הפרויקטים שלהם
CREATE POLICY "Contractors can delete their own projects"
ON public.projects
FOR DELETE
TO authenticated
USING (contractor_id = auth.uid());

-- הוספת מדיניות RLS למחיקת קודי פרויקט
CREATE POLICY "Contractors can delete project codes for their projects"
ON public.project_codes
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p 
    WHERE p.id = project_codes.project_id 
    AND p.contractor_id = auth.uid()
  )
);

-- הוספת מדיניות RLS למחיקת דיירי פרויקט
CREATE POLICY "Contractors can delete project tenants for their projects"
ON public.project_tenants
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p 
    WHERE p.id = project_tenants.project_id 
    AND p.contractor_id = auth.uid()
  )
);

-- הוספת מדיניות RLS למחיקת פניות שירות
CREATE POLICY "Contractors can delete service requests for their projects"
ON public.service_requests
FOR DELETE
TO authenticated
USING (contractor_id = auth.uid());

-- הוספת מדיניות RLS למחיקת הודעות
CREATE POLICY "Contractors can delete announcements for their projects"
ON public.announcements
FOR DELETE
TO authenticated
USING (contractor_id = auth.uid());

-- יצירת פונקציה למחיקה קסקדית של פרויקט
CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- בדיקה שהמשתמש הוא הקבלן של הפרויקט
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id_param AND contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete your own projects';
  END IF;

  -- מחיקת הודעות
  DELETE FROM public.announcements WHERE project_id = project_id_param;
  
  -- מחיקת פניות שירות
  DELETE FROM public.service_requests WHERE project_id = project_id_param;
  
  -- מחיקת דיירי פרויקט
  DELETE FROM public.project_tenants WHERE project_id = project_id_param;
  
  -- מחיקת קודי פרויקט
  DELETE FROM public.project_codes WHERE project_id = project_id_param;
  
  -- מחיקת הפרויקט עצמו
  DELETE FROM public.projects WHERE id = project_id_param;
END;
$$;
