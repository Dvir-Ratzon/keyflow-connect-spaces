-- Create RLS policies for storage.objects table
DROP POLICY IF EXISTS "Tenants can upload their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Tenants can view their own documents" ON storage.objects;
DROP POLICY IF EXISTS "Tenants can delete their own documents" ON storage.objects;

CREATE POLICY "Tenants can upload their own documents" 
ON storage.objects 
FOR INSERT 
WITH CHECK (
  bucket_id = 'tenant-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Tenants can view their own documents" 
ON storage.objects 
FOR SELECT 
USING (
  bucket_id = 'tenant-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Tenants can delete their own documents" 
ON storage.objects 
FOR DELETE 
USING (
  bucket_id = 'tenant-documents' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Create function to ensure default folders exist for tenants
CREATE OR REPLACE FUNCTION public.ensure_default_tenant_folders(
  tenant_uuid uuid,
  project_uuid uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  default_folders text[] := ARRAY['מסמכים כלליים', 'חוזים', 'קבלות', 'תכתובות'];
  folder_name text;
BEGIN
  -- Create default folders if they don't exist
  FOREACH folder_name IN ARRAY default_folders
  LOOP
    INSERT INTO public.tenant_folders (tenant_id, project_id, name)
    VALUES (tenant_uuid, project_uuid, folder_name)
    ON CONFLICT (tenant_id, project_id, name) DO NOTHING;
  END LOOP;
END;
$$;