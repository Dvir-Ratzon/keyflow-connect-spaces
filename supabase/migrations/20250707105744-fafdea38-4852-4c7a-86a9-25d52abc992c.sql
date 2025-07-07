
-- יצירת RLS policies עבור bucket announcement-files
CREATE POLICY "Contractors can upload announcement files"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'announcement-files' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'contractor'
    )
  );

CREATE POLICY "Users can view announcement files they have access to"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'announcement-files' AND (
      -- Contractors can see their own announcement files
      EXISTS (
        SELECT 1 FROM public.announcement_files af
        JOIN public.announcements a ON af.announcement_id = a.id
        WHERE af.file_url LIKE '%' || name || '%' 
        AND a.contractor_id = auth.uid()
      ) OR
      -- Tenants can see files from announcements in their projects
      EXISTS (
        SELECT 1 FROM public.announcement_files af
        JOIN public.announcements a ON af.announcement_id = a.id
        JOIN public.project_tenants pt ON a.project_id = pt.project_id
        WHERE af.file_url LIKE '%' || name || '%' 
        AND pt.tenant_id = auth.uid()
        AND (a.target_tenant_id IS NULL OR a.target_tenant_id = auth.uid())
      ) OR
      -- Admins can see all
      EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
      )
    )
  );

CREATE POLICY "Contractors can delete their announcement files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'announcement-files' AND
    EXISTS (
      SELECT 1 FROM public.announcement_files af
      JOIN public.announcements a ON af.announcement_id = a.id
      WHERE af.file_url LIKE '%' || name || '%' 
      AND a.contractor_id = auth.uid()
    )
  );
