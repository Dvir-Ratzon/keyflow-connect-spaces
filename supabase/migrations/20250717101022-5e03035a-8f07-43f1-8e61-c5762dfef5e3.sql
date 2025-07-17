-- Fix RLS policies for announcement files storage access
-- Drop existing policies and create comprehensive ones

-- Drop existing policies
DROP POLICY IF EXISTS "Contractors can upload announcement files" ON storage.objects;
DROP POLICY IF EXISTS "Contractors can delete announcement files" ON storage.objects;
DROP POLICY IF EXISTS "Tenants can view announcement files for their projects" ON storage.objects;

-- Create comprehensive RLS policies for announcement files
CREATE POLICY "Contractors can manage announcement files"
ON storage.objects
FOR ALL
TO authenticated
USING (
  bucket_id = 'announcement-files' AND
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'contractor'
  )
)
WITH CHECK (
  bucket_id = 'announcement-files' AND
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'contractor'
  )
);

-- Create policy for tenants to view announcement files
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
    WHERE af.file_url = name
    AND pt.tenant_id = auth.uid()
    AND (a.target_tenant_id IS NULL OR a.target_tenant_id = auth.uid())
  )
);