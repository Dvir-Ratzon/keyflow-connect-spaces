-- הוספת מדיניות RLS לטבלת announcement_files כדי לאפשר לדיירים לראות קבצים
CREATE POLICY "Tenants can view announcement files for their projects"
ON public.announcement_files
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.announcements a
    JOIN public.project_tenants pt ON a.project_id = pt.project_id
    WHERE a.id = announcement_files.announcement_id
    AND pt.tenant_id = auth.uid()
    AND (a.target_tenant_id IS NULL OR a.target_tenant_id = auth.uid())
  )
);