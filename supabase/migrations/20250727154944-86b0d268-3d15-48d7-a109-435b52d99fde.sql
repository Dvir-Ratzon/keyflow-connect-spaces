-- Create proper policies for tenant-documents storage bucket
INSERT INTO storage.policies (id, bucket_id, command, check_expression, using_expression)
VALUES 
  ('tenant-documents-insert', 'tenant-documents', 'INSERT', 
   'bucket_id = ''tenant-documents'' AND auth.uid()::text = (storage.foldername(name))[1]', 
   NULL),
  ('tenant-documents-select', 'tenant-documents', 'SELECT', 
   NULL,
   'bucket_id = ''tenant-documents'' AND auth.uid()::text = (storage.foldername(name))[1]'),
  ('tenant-documents-delete', 'tenant-documents', 'DELETE', 
   NULL,
   'bucket_id = ''tenant-documents'' AND auth.uid()::text = (storage.foldername(name))[1]')
ON CONFLICT (id) DO UPDATE SET
  check_expression = EXCLUDED.check_expression,
  using_expression = EXCLUDED.using_expression;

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