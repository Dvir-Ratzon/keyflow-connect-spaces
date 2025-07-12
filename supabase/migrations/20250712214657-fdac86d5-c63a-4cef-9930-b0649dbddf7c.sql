-- Drop and recreate the delete_project_cascade function to return tenant IDs
DROP FUNCTION IF EXISTS public.delete_project_cascade(uuid);

CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  tenant_record RECORD;
  deleted_tenant_ids uuid[] := '{}';
  deleted_counts jsonb := '{}';
  announcements_count integer := 0;
  service_requests_count integer := 0;
  tenants_count integer := 0;
  codes_count integer := 0;
  chats_count integer := 0;
  documents_count integer := 0;
  folders_count integer := 0;
  notifications_count integer := 0;
BEGIN
  -- בדיקה שהמשתמש הוא הקבלן של הפרויקט
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id_param AND contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete your own projects';
  END IF;

  RAISE LOG 'Starting project deletion for project: %', project_id_param;

  -- Collect tenant IDs before deletion for auth cleanup
  FOR tenant_record IN
    SELECT pt.tenant_id
    FROM public.project_tenants pt
    WHERE pt.project_id = project_id_param
  LOOP
    deleted_tenant_ids := deleted_tenant_ids || tenant_record.tenant_id;
    RAISE LOG 'Collected tenant ID for auth deletion: %', tenant_record.tenant_id;
  END LOOP;

  RAISE LOG 'Collected % tenant IDs for auth cleanup: %', array_length(deleted_tenant_ids, 1), deleted_tenant_ids;

  -- מחיקת הודעות
  DELETE FROM public.announcements WHERE project_id = project_id_param;
  GET DIAGNOSTICS announcements_count = ROW_COUNT;
  RAISE LOG 'Deleted % announcements', announcements_count;
  
  -- מחיקת פניות שירות
  DELETE FROM public.service_requests WHERE project_id = project_id_param;
  GET DIAGNOSTICS service_requests_count = ROW_COUNT;
  RAISE LOG 'Deleted % service requests', service_requests_count;

  -- מחיקת צ'אטים
  DELETE FROM public.chats WHERE project_id = project_id_param;
  GET DIAGNOSTICS chats_count = ROW_COUNT;
  RAISE LOG 'Deleted % chats', chats_count;

  -- מחיקת מסמכי דיירים
  DELETE FROM public.tenant_documents WHERE project_id = project_id_param;
  GET DIAGNOSTICS documents_count = ROW_COUNT;
  RAISE LOG 'Deleted % tenant documents', documents_count;

  -- מחיקת תיקיות דיירים
  DELETE FROM public.tenant_folders WHERE project_id = project_id_param;
  GET DIAGNOSTICS folders_count = ROW_COUNT;
  RAISE LOG 'Deleted % tenant folders', folders_count;

  -- מחיקת התראות
  DELETE FROM public.notifications WHERE related_id = project_id_param::text;
  GET DIAGNOSTICS notifications_count = ROW_COUNT;
  RAISE LOG 'Deleted % notifications', notifications_count;
  
  -- מחיקת דיירי פרויקט
  DELETE FROM public.project_tenants WHERE project_id = project_id_param;
  GET DIAGNOSTICS tenants_count = ROW_COUNT;
  RAISE LOG 'Deleted % project tenants', tenants_count;
  
  -- מחיקת קודי פרויקט
  DELETE FROM public.project_codes WHERE project_id = project_id_param;
  GET DIAGNOSTICS codes_count = ROW_COUNT;
  RAISE LOG 'Deleted % project codes', codes_count;
  
  -- מחיקת הפרויקט עצמו
  DELETE FROM public.projects WHERE id = project_id_param;
  
  -- Build the response with tenant IDs for auth cleanup
  deleted_counts := jsonb_build_object(
    'announcements', announcements_count,
    'service_requests', service_requests_count,
    'chats', chats_count,
    'documents', documents_count,
    'folders', folders_count,
    'notifications', notifications_count,
    'project_tenants', tenants_count,
    'project_codes', codes_count
  );

  RAISE LOG 'Project deletion completed. Returning tenant IDs: %', deleted_tenant_ids;

  RETURN jsonb_build_object(
    'success', true,
    'project_id', project_id_param,
    'deleted_tenant_ids', to_jsonb(deleted_tenant_ids),
    'deleted_counts', deleted_counts,
    'timestamp', now()
  );

EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error during project deletion: %', SQLERRM;
    RAISE EXCEPTION 'Failed to delete project: %', SQLERRM;
    
    -- Return error response
    RETURN jsonb_build_object(
      'success', false,
      'error', SQLERRM,
      'timestamp', now()
    );
END;
$function$;