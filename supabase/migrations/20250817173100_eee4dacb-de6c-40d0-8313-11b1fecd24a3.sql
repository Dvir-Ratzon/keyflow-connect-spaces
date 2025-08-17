
-- ROLLBACK: Remove newly added/duplicate indexes to previous state

-- project_tenants (keep older indexes: idx_project_tenants_project, idx_project_tenants_tenant)
DROP INDEX IF EXISTS public.idx_project_tenants_project_id;
DROP INDEX IF EXISTS public.idx_project_tenants_tenant_id;
DROP INDEX IF EXISTS public.idx_project_tenants_project_tenant;

-- service_requests (keep combined older ones, remove simple ones added last)
DROP INDEX IF EXISTS public.idx_service_requests_contractor_id;
DROP INDEX IF EXISTS public.idx_service_requests_tenant_id;
DROP INDEX IF EXISTS public.idx_service_requests_project_id;
DROP INDEX IF EXISTS public.idx_service_requests_status;
DROP INDEX IF EXISTS public.idx_service_requests_created_at;

-- notifications
DROP INDEX IF EXISTS public.idx_notifications_is_read_created_at;

-- chat_messages
DROP INDEX IF EXISTS public.idx_chat_messages_chat_created_at;

-- file tables
DROP INDEX IF EXISTS public.idx_announcement_files_announcement_id;
DROP INDEX IF EXISTS public.idx_service_request_files_request_id;
DROP INDEX IF EXISTS public.idx_chat_message_files_chat_id;

-- ROLLBACK: Restore validate_project_code_secure to previous hyphenated format XXX-XXX
CREATE OR REPLACE FUNCTION public.validate_project_code_secure(input_code text)
RETURNS TABLE(project_id uuid, contractor_id uuid, project_name text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  -- Input validation
  IF input_code IS NULL OR LENGTH(trim(input_code)) = 0 THEN
    RAISE EXCEPTION 'Project code is required';
  END IF;

  -- Previous format: 3+3 alphanumeric with a hyphen (e.g., ABC-123)
  IF NOT (trim(upper(input_code)) ~ '^[A-Z0-9]{3}-[A-Z0-9]{3}$') THEN
    RAISE EXCEPTION 'Invalid project code format. Expected format: XXX-XXX';
  END IF;

  RETURN QUERY
  SELECT p.id, p.contractor_id, p.name
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(trim(input_code))
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', input_code;
  END IF;
END;
$function$;
