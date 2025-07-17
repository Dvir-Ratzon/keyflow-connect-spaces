-- מחיקת כל המדיניות הישנה והמתנגשת
DROP POLICY IF EXISTS "Tenants can view files for their project announcements" ON storage.objects;
DROP POLICY IF EXISTS "Users can view announcement files" ON storage.objects;

-- יצירת מדיניות חדשה ומתוקנת
CREATE POLICY "Tenants can view announcement files for their projects"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'announcement-files' AND
  EXISTS (
    SELECT 1
    FROM public.announcement_files af
    JOIN public.announcements a ON af.announcement_id = a.id
    JOIN public.project_tenants pt ON a.project_id = pt.project_id
    WHERE af.file_url = name  -- התאמה מדויקת במקום LIKE
    AND pt.tenant_id = auth.uid()
    AND (a.target_tenant_id IS NULL OR a.target_tenant_id = auth.uid())
  )
);