
-- מחיקת policies קיימים של announcement-files bucket
DROP POLICY IF EXISTS "Contractors can upload announcement files" ON storage.objects;
DROP POLICY IF EXISTS "Users can view announcement files they have access to" ON storage.objects;
DROP POLICY IF EXISTS "Contractors can delete their announcement files" ON storage.objects;

-- יצירת policies מתוקנים עם לוגיקה פשוטה יותר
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

CREATE POLICY "Users can view announcement files"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'announcement-files'
  );

CREATE POLICY "Contractors can delete announcement files"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'announcement-files' AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'contractor'
    )
  );

-- יצירת bucket אם לא קיים
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'announcement-files',
  'announcement-files',
  false,
  10485760, -- 10MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain', 'application/zip', 'application/x-rar-compressed']
)
ON CONFLICT (id) DO UPDATE SET
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;
