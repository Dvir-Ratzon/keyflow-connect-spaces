
-- Create comprehensive tenant deletion function
CREATE OR REPLACE FUNCTION public.delete_tenant_cascade(tenant_id_param uuid, project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  tenant_record RECORD;
  deletion_summary jsonb := '{}';
  deleted_counts jsonb := '{}';
  chat_files_count integer := 0;
  tenant_documents_count integer := 0;
  announcement_files_count integer := 0;
  service_request_files_count integer := 0;
  chats_count integer := 0;
  chat_messages_count integer := 0;
  service_requests_count integer := 0;
  service_responses_count integer := 0;
  announcements_count integer := 0;
  notifications_count integer := 0;
  activity_logs_count integer := 0;
BEGIN
  -- Log the start of deletion process
  RAISE LOG 'Starting comprehensive tenant deletion for tenant: % in project: %', tenant_id_param, project_id_param;
  
  -- Validate that the requesting user is the contractor of the project
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id_param AND contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete tenants from your own projects';
  END IF;

  -- Validate that the tenant exists in the specified project
  SELECT * INTO tenant_record
  FROM public.project_tenants pt
  JOIN public.profiles p ON pt.tenant_id = p.id
  WHERE pt.tenant_id = tenant_id_param AND pt.project_id = project_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tenant not found in the specified project';
  END IF;

  RAISE LOG 'Tenant validation passed, starting deletion cascade...';

  -- 1. Delete chat message files
  DELETE FROM public.chat_message_files 
  WHERE chat_id IN (
    SELECT id FROM public.chats 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS chat_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % chat message files', chat_files_count;

  -- 2. Delete chat messages
  DELETE FROM public.chat_messages 
  WHERE chat_id IN (
    SELECT id FROM public.chats 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS chat_messages_count = ROW_COUNT;
  RAISE LOG 'Deleted % chat messages', chat_messages_count;

  -- 3. Delete chats
  DELETE FROM public.chats 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS chats_count = ROW_COUNT;
  RAISE LOG 'Deleted % chats', chats_count;

  -- 4. Delete service request response files
  DELETE FROM public.service_request_response_files 
  WHERE response_id IN (
    SELECT srr.id FROM public.service_request_responses srr
    JOIN public.service_requests sr ON srr.service_request_id = sr.id
    WHERE sr.tenant_id = tenant_id_param AND sr.project_id = project_id_param
  );
  GET DIAGNOSTICS service_request_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % service request response files', service_request_files_count;

  -- 5. Delete service request responses
  DELETE FROM public.service_request_responses 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS service_responses_count = ROW_COUNT;
  RAISE LOG 'Deleted % service request responses', service_responses_count;

  -- 6. Delete service request files
  DELETE FROM public.service_request_files 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  -- Note: service_request_files_count already counted above

  -- 7. Delete service requests
  DELETE FROM public.service_requests 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS service_requests_count = ROW_COUNT;
  RAISE LOG 'Deleted % service requests', service_requests_count;

  -- 8. Delete announcement files for targeted announcements
  DELETE FROM public.announcement_files 
  WHERE announcement_id IN (
    SELECT id FROM public.announcements 
    WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS announcement_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % announcement files', announcement_files_count;

  -- 9. Delete targeted announcements
  DELETE FROM public.announcements 
  WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS announcements_count = ROW_COUNT;
  RAISE LOG 'Deleted % targeted announcements', announcements_count;

  -- 10. Delete tenant documents
  DELETE FROM public.tenant_documents 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS tenant_documents_count = ROW_COUNT;
  RAISE LOG 'Deleted % tenant documents', tenant_documents_count;

  -- 11. Delete tenant folders
  DELETE FROM public.tenant_folders 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;

  -- 12. Delete notifications for this tenant
  DELETE FROM public.notifications 
  WHERE user_id = tenant_id_param;
  GET DIAGNOSTICS notifications_count = ROW_COUNT;
  RAISE LOG 'Deleted % notifications', notifications_count;

  -- 13. Delete activity logs for this tenant
  DELETE FROM public.activity_log 
  WHERE user_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS activity_logs_count = ROW_COUNT;
  RAISE LOG 'Deleted % activity log entries', activity_logs_count;

  -- 14. Remove tenant from project
  DELETE FROM public.project_tenants 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;

  -- 15. Delete the tenant profile (only if not in other projects)
  IF NOT EXISTS (
    SELECT 1 FROM public.project_tenants 
    WHERE tenant_id = tenant_id_param AND project_id != project_id_param
  ) THEN
    DELETE FROM public.profiles WHERE id = tenant_id_param;
    RAISE LOG 'Deleted tenant profile as they had no other project associations';
  ELSE
    RAISE LOG 'Tenant profile preserved as they are associated with other projects';
  END IF;

  -- Build deletion summary
  deletion_summary := jsonb_build_object(
    'tenant_id', tenant_id_param,
    'project_id', project_id_param,
    'tenant_name', tenant_record.full_name,
    'deleted_counts', jsonb_build_object(
      'chat_files', chat_files_count,
      'chat_messages', chat_messages_count,
      'chats', chats_count,
      'service_request_files', service_request_files_count,
      'service_request_responses', service_responses_count,
      'service_requests', service_requests_count,
      'announcement_files', announcement_files_count,
      'announcements', announcements_count,
      'tenant_documents', tenant_documents_count,
      'notifications', notifications_count,
      'activity_logs', activity_logs_count
    ),
    'timestamp', now()
  );

  RAISE LOG 'Tenant deletion completed successfully: %', deletion_summary;
  RETURN deletion_summary;

EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error during tenant deletion: %', SQLERRM;
    RAISE EXCEPTION 'Failed to delete tenant: %', SQLERRM;
END;
$$;
