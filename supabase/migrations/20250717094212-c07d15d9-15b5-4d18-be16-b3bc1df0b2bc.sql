-- הוספת מדיניות RLS שמאפשרת לדיירים לראות קבצים של הודעות בפרויקטים שלהם
CREATE POLICY "Tenants can view files for their project announcements" 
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
    WHERE af.file_url LIKE '%' || name || '%'
    AND pt.tenant_id = auth.uid()
    AND (a.target_tenant_id IS NULL OR a.target_tenant_id = auth.uid())
  )
);