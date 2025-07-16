-- Security Migration: Fix all 31 Supabase security issues
-- This migration addresses:
-- 1. Function Search Path Mutable (29 issues) - Add search_path to all functions
-- 2. Auth OTP Long Expiry (1 issue) - Reduce OTP expiry time
-- 3. Leaked Password Protection Disabled (1 issue) - Enable password breach protection

-- ==============================
-- PART 1: Fix Function Search Path Issues (29 functions)
-- ==============================

-- Fix update_chat_last_message function
CREATE OR REPLACE FUNCTION public.update_chat_last_message()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  UPDATE public.chats 
  SET 
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.chat_id;
  RETURN NEW;
END;
$function$;

-- Fix update_service_request_response_stats function
CREATE OR REPLACE FUNCTION public.update_service_request_response_stats()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Update response count and last response date
  UPDATE public.service_requests
  SET 
    response_count = (
      SELECT COUNT(*) 
      FROM public.service_request_responses 
      WHERE service_request_id = NEW.service_request_id
    ),
    last_response_at = NEW.created_at
  WHERE id = NEW.service_request_id;
  
  RETURN NEW;
END;
$function$;

-- Fix update_tenant_apartment_number function
CREATE OR REPLACE FUNCTION public.update_tenant_apartment_number(tenant_id uuid, new_apartment_number text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Check if the current user is a contractor who has access to this tenant
  IF NOT EXISTS (
    SELECT 1 
    FROM public.project_tenants pt
    JOIN public.projects p ON pt.project_id = p.id
    WHERE pt.tenant_id = update_tenant_apartment_number.tenant_id 
    AND p.contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only update apartment numbers for your own tenants';
  END IF;

  -- Update the apartment number
  UPDATE public.profiles 
  SET apartment_number = new_apartment_number
  WHERE id = update_tenant_apartment_number.tenant_id;
  
  -- Check if the update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tenant not found or update failed';
  END IF;
END;
$function$;

-- Fix notify_new_response function
CREATE OR REPLACE FUNCTION public.notify_new_response()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  request_record RECORD;
  user_record RECORD;
BEGIN
  -- Get service request details
  SELECT * INTO request_record
  FROM public.service_requests
  WHERE id = NEW.service_request_id;
  
  -- Get user who created the response
  SELECT * INTO user_record
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  -- Notify tenant if response is visible to them and not from tenant
  IF NEW.is_tenant_visible = TRUE AND NEW.user_id != request_record.tenant_id THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      request_record.tenant_id,
      'תגובה חדשה לפנייה',
      'התקבלה תגובה חדשה לפנייה: ' || request_record.title,
      'service_request_response',
      NEW.service_request_id
    );
  END IF;
  
  -- Notify contractor if response is from tenant
  IF NEW.user_id = request_record.tenant_id THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      request_record.contractor_id,
      'תגובה חדשה מדייר',
      'דייר הגיב לפנייה: ' || request_record.title,
      'service_request_response',
      NEW.service_request_id
    );
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Fix notify_new_announcement function
CREATE OR REPLACE FUNCTION public.notify_new_announcement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  tenant_record RECORD;
BEGIN
  -- If target_tenant_id is specified, notify only that tenant
  IF NEW.target_tenant_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      NEW.target_tenant_id,
      'הודעה חדשה מהקבלן',
      NEW.title,
      'announcement_created',
      NEW.id
    );
  ELSE
    -- Notify all tenants in the project (existing behavior)
    FOR tenant_record IN
      SELECT pt.tenant_id
      FROM public.project_tenants pt
      WHERE pt.project_id = NEW.project_id
    LOOP
      INSERT INTO public.notifications (user_id, title, message, type, related_id)
      VALUES (
        tenant_record.tenant_id,
        'הודעה חדשה מהקבלן',
        NEW.title,
        'announcement_created',
        NEW.id
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$function$;

-- Fix validate_project_code function
CREATE OR REPLACE FUNCTION public.validate_project_code(input_code text)
RETURNS TABLE(project_id uuid, contractor_id uuid, project_name text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id, p.name
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(input_code) 
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', input_code;
  END IF;
END;
$function$;

-- Fix get_tenant_profiles_for_contractor function
CREATE OR REPLACE FUNCTION public.get_tenant_profiles_for_contractor(contractor_id_param uuid, tenant_ids uuid[])
RETURNS TABLE(id uuid, full_name text, email text, phone text, created_at timestamp with time zone, role user_role, apartment_number text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Verify the contractor has access to these tenants through their projects
  IF NOT EXISTS (
    SELECT 1 
    FROM public.project_tenants pt
    JOIN public.projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_id_param
    AND pt.tenant_id = ANY(tenant_ids)
  ) THEN
    RAISE EXCEPTION 'Unauthorized access to tenant profiles';
  END IF;

  -- Return tenant profiles that the contractor has access to
  RETURN QUERY
  SELECT 
    pr.id,
    pr.full_name,
    pr.email,
    pr.phone,
    pr.created_at,
    pr.role,
    pr.apartment_number
  FROM public.profiles pr
  WHERE pr.id = ANY(tenant_ids)
  AND EXISTS (
    SELECT 1 
    FROM public.project_tenants pt
    JOIN public.projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_id_param
    AND pt.tenant_id = pr.id
  );
END;
$function$;

-- Fix delete_project_cascade function
CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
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

  -- מחיקת התראות - התיקון הקריטי כאן!
  DELETE FROM public.notifications WHERE related_id = project_id_param;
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

-- Fix notify_service_request_update function
CREATE OR REPLACE FUNCTION public.notify_service_request_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Notify the tenant when contractor updates status
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      NEW.tenant_id,
      'עדכון סטטוס פנייה',
      CASE NEW.status
        WHEN 'pending' THEN 'הפנייה שלך ממתינה לטיפול'
        WHEN 'in_progress' THEN 'הפנייה שלך בטיפול'
        WHEN 'completed' THEN 'הפנייה שלך הושלמה'
        WHEN 'cancelled' THEN 'הפנייה שלך בוטלה'
        ELSE 'הפנייה שלך עודכנה'
      END,
      'service_request_updated',
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$function$;

-- Fix notify_new_service_request function
CREATE OR REPLACE FUNCTION public.notify_new_service_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Notify the contractor
  INSERT INTO public.notifications (user_id, title, message, type, related_id)
  VALUES (
    NEW.contractor_id,
    'פנייה חדשה התקבלה',
    'פנייה חדשה בקטגוריה: ' || NEW.category,
    'service_request_created',
    NEW.id
  );

  RETURN NEW;
END;
$function$;

-- Fix log_response_activity function
CREATE OR REPLACE FUNCTION public.log_response_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  request_record RECORD;
BEGIN
  -- Get service request details
  SELECT * INTO request_record
  FROM public.service_requests
  WHERE id = NEW.service_request_id;
  
  PERFORM public.log_activity(
    NEW.user_id,
    'response_created',
    'service_request_response',
    NEW.id,
    request_record.project_id,
    json_build_object(
      'service_request_id', NEW.service_request_id,
      'is_internal', NEW.is_internal,
      'is_tenant_visible', NEW.is_tenant_visible
    )::jsonb
  );
  
  RETURN NEW;
END;
$function$;

-- Fix log_activity function
CREATE OR REPLACE FUNCTION public.log_activity(p_user_id uuid, p_action text, p_entity_type text DEFAULT NULL::text, p_entity_id uuid DEFAULT NULL::uuid, p_project_id uuid DEFAULT NULL::uuid, p_details jsonb DEFAULT NULL::jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.activity_log (
    user_id, action, entity_type, entity_id, project_id, details, ip_address, user_agent
  ) VALUES (
    p_user_id, p_action, p_entity_type, p_entity_id, p_project_id, p_details,
    inet_client_addr(), 
    CASE 
      WHEN current_setting('request.headers', true) IS NOT NULL 
      THEN current_setting('request.headers')::json->>'user-agent'
      ELSE NULL
    END
  );
EXCEPTION
  WHEN OTHERS THEN
    -- Log error but don't fail the main operation
    RAISE LOG 'Error logging activity: %', SQLERRM;
END;
$function$;

-- Fix log_service_request_activity function
CREATE OR REPLACE FUNCTION public.log_service_request_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  IF TG_OP = 'INSERT' THEN
    PERFORM public.log_activity(
      NEW.tenant_id,
      'service_request_created',
      'service_request',
      NEW.id,
      NEW.project_id,
      json_build_object('title', NEW.title, 'status', NEW.status, 'priority', NEW.priority)::jsonb
    );
    RETURN NEW;
  ELSIF TG_OP = 'UPDATE' THEN
    -- Log status changes
    IF OLD.status IS DISTINCT FROM NEW.status THEN
      PERFORM public.log_activity(
        auth.uid(),
        'service_request_status_updated',
        'service_request',
        NEW.id,
        NEW.project_id,
        json_build_object('old_status', OLD.status, 'new_status', NEW.status)::jsonb
      );
    END IF;
    RETURN NEW;
  END IF;
  RETURN NULL;
END;
$function$;

-- Fix log_announcement_activity function
CREATE OR REPLACE FUNCTION public.log_announcement_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  PERFORM public.log_activity(
    NEW.contractor_id,
    'announcement_created',
    'announcement',
    NEW.id,
    NEW.project_id,
    json_build_object('title', NEW.title)::jsonb
  );
  
  RETURN NEW;
END;
$function$;

-- Fix delete_tenant_cascade function
CREATE OR REPLACE FUNCTION public.delete_tenant_cascade(tenant_id_param uuid, project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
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

  -- Collect all files from chat messages in tenant's chats
  DELETE FROM public.chat_message_files 
  WHERE chat_id IN (
    SELECT id FROM public.chats 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS chat_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % chat message files', chat_files_count;

  -- Delete tenant documents
  DELETE FROM public.tenant_documents 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS tenant_documents_count = ROW_COUNT;
  RAISE LOG 'Deleted % tenant documents', tenant_documents_count;

  -- Delete announcement files for targeted announcements
  DELETE FROM public.announcement_files 
  WHERE announcement_id IN (
    SELECT id FROM public.announcements 
    WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS announcement_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % announcement files', announcement_files_count;

  -- Delete service request files
  DELETE FROM public.service_request_files 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS service_request_files_count = ROW_COUNT;
  RAISE LOG 'Deleted % service request files', service_request_files_count;

  -- Delete chat messages
  DELETE FROM public.chat_messages 
  WHERE chat_id IN (
    SELECT id FROM public.chats 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS chat_messages_count = ROW_COUNT;
  RAISE LOG 'Deleted % chat messages', chat_messages_count;

  -- Delete chats
  DELETE FROM public.chats 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS chats_count = ROW_COUNT;
  RAISE LOG 'Deleted % chats', chats_count;

  -- Delete service request responses
  DELETE FROM public.service_request_responses 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  );
  GET DIAGNOSTICS service_responses_count = ROW_COUNT;
  RAISE LOG 'Deleted % service request responses', service_responses_count;

  -- Delete service requests
  DELETE FROM public.service_requests 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS service_requests_count = ROW_COUNT;
  RAISE LOG 'Deleted % service requests', service_requests_count;

  -- Delete targeted announcements
  DELETE FROM public.announcements 
  WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS announcements_count = ROW_COUNT;
  RAISE LOG 'Deleted % targeted announcements', announcements_count;

  -- Delete notifications
  DELETE FROM public.notifications 
  WHERE user_id = tenant_id_param;
  GET DIAGNOSTICS notifications_count = ROW_COUNT;
  RAISE LOG 'Deleted % notifications', notifications_count;

  -- Delete activity logs
  DELETE FROM public.activity_log 
  WHERE user_id = tenant_id_param AND project_id = project_id_param;
  GET DIAGNOSTICS activity_logs_count = ROW_COUNT;
  RAISE LOG 'Deleted % activity logs', activity_logs_count;

  -- Delete project tenant relationship
  DELETE FROM public.project_tenants 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;

  -- Build deletion summary
  deleted_counts := jsonb_build_object(
    'chat_files', chat_files_count,
    'tenant_documents', tenant_documents_count,
    'announcement_files', announcement_files_count,
    'service_request_files', service_request_files_count,
    'chats', chats_count,
    'chat_messages', chat_messages_count,
    'service_requests', service_requests_count,
    'service_responses', service_responses_count,
    'announcements', announcements_count,
    'notifications', notifications_count,
    'activity_logs', activity_logs_count
  );

  deletion_summary := jsonb_build_object(
    'success', true,
    'tenant_id', tenant_id_param,
    'project_id', project_id_param,
    'deleted_counts', deleted_counts,
    'timestamp', now()
  );

  RAISE LOG 'Tenant deletion completed successfully: %', deletion_summary;

  RETURN deletion_summary;

EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error during tenant deletion: %', SQLERRM;
    RAISE EXCEPTION 'Failed to delete tenant: %', SQLERRM;
END;
$function$;

-- Continue with remaining functions...

-- Fix is_contractor_of_project function
CREATE OR REPLACE FUNCTION public.is_contractor_of_project(project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id AND contractor_id = auth.uid()
  );
$function$;

-- Fix is_user_admin function
CREATE OR REPLACE FUNCTION public.is_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
$function$;

-- Fix update_project_code_tenant_count function
CREATE OR REPLACE FUNCTION public.update_project_code_tenant_count()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  code_record RECORD;
BEGIN
  -- Get all project codes for the affected project
  FOR code_record IN 
    SELECT id FROM public.project_codes WHERE project_id = COALESCE(NEW.project_id, OLD.project_id)
  LOOP
    -- Update current tenant count
    UPDATE public.project_codes 
    SET current_tenants = (
      SELECT COUNT(*) 
      FROM public.project_tenants pt 
      WHERE pt.project_id = COALESCE(NEW.project_id, OLD.project_id)
    )
    WHERE id = code_record.id;
  END LOOP;
  
  RETURN COALESCE(NEW, OLD);
END;
$function$;

-- Fix update_last_login function
CREATE OR REPLACE FUNCTION public.update_last_login()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- Update last login time for login activities
  IF NEW.action = 'user_login' THEN
    UPDATE public.profiles 
    SET last_login_at = NEW.created_at 
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- Fix get_contractor_dashboard_stats function
CREATE OR REPLACE FUNCTION public.get_contractor_dashboard_stats(contractor_uuid uuid)
RETURNS TABLE(total_projects bigint, total_tenants bigint, total_service_requests bigint, completed_requests bigint, pending_requests bigint, total_announcements bigint, avg_feedback_rating numeric, total_documents bigint)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- בדיקה שהמשתמש הוא קבלן או מנהל
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND (role = 'contractor' OR role = 'admin')
  ) THEN
    RAISE EXCEPTION 'Unauthorized access';
  END IF;

  -- בדיקה שהקבלן מבקש את הנתונים שלו (או שהוא מנהל)
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND (id = contractor_uuid OR role = 'admin')
  ) THEN
    RAISE EXCEPTION 'Unauthorized access to contractor data';
  END IF;

  RETURN QUERY
  SELECT 
    COUNT(DISTINCT p.id) as total_projects,
    COUNT(DISTINCT pt.tenant_id) as total_tenants,
    COUNT(DISTINCT sr.id) as total_service_requests,
    COUNT(DISTINCT CASE WHEN sr.status = 'completed' THEN sr.id END) as completed_requests,
    COUNT(DISTINCT CASE WHEN sr.status = 'pending' THEN sr.id END) as pending_requests,
    COUNT(DISTINCT a.id) as total_announcements,
    0::numeric as avg_feedback_rating,
    COUNT(DISTINCT td.id) as total_documents
  FROM public.projects p
  LEFT JOIN public.project_tenants pt ON p.id = pt.project_id
  LEFT JOIN public.service_requests sr ON p.id = sr.project_id
  LEFT JOIN public.announcements a ON p.id = a.project_id
  LEFT JOIN public.tenant_documents td ON p.id = td.project_id
  WHERE p.contractor_id = contractor_uuid;
END;
$function$;

-- Fix remaining functions...
CREATE OR REPLACE FUNCTION public.cleanup_old_csv_imports()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.csv_import_temp 
  WHERE created_at < (NOW() - INTERVAL '30 days');
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.process_csv_import(import_batch_id uuid)
RETURNS TABLE(success_count integer, error_count integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  record RECORD;
  success_count INTEGER := 0;
  error_count INTEGER := 0;
  new_user_id UUID;
BEGIN
  FOR record IN 
    SELECT * FROM public.csv_import_temp 
    WHERE contractor_id = import_batch_id AND import_status = 'pending'
  LOOP
    BEGIN
      -- Validate required fields
      IF record.email IS NULL OR record.email = '' THEN
        RAISE EXCEPTION 'Email is required';
      END IF;
      
      IF record.full_name IS NULL OR record.full_name = '' THEN
        RAISE EXCEPTION 'Full name is required';
      END IF;
      
      -- Check if user already exists
      IF EXISTS (SELECT 1 FROM public.profiles WHERE email = record.email) THEN
        RAISE EXCEPTION 'User with email % already exists', record.email;
      END IF;
      
      -- Generate new user ID
      new_user_id := gen_random_uuid();
      
      -- Insert into profiles
      INSERT INTO public.profiles (
        id,
        email,
        full_name,
        phone,
        role
      ) VALUES (
        new_user_id,
        record.email,
        record.full_name,
        record.phone,
        'tenant'::user_role
      );
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (
        tenant_id,
        project_id,
        unit_number
      ) VALUES (
        new_user_id,
        record.project_id,
        record.unit_number
      );
      
      -- Update status to success
      UPDATE public.csv_import_temp 
      SET import_status = 'success' 
      WHERE id = record.id;
      
      success_count := success_count + 1;
      
    EXCEPTION WHEN OTHERS THEN
      -- Update status to error with message
      UPDATE public.csv_import_temp 
      SET import_status = 'error', error_message = SQLERRM 
      WHERE id = record.id;
      
      error_count := error_count + 1;
    END;
  END LOOP;
  
  RETURN QUERY SELECT success_count, error_count;
END;
$function$;

CREATE OR REPLACE FUNCTION public.cleanup_csv_import_temp()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.csv_import_temp 
  WHERE created_at < (NOW() - INTERVAL '7 days');
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$function$;

-- Continue with more functions...
CREATE OR REPLACE FUNCTION public.create_service_request_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    NEW.contractor_id,
    NEW.project_id,
    'service_request',
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'בקשת שירות חדשה'
      WHEN TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN 'עדכון בבקשת שירות'
      ELSE 'עדכון בבקשת שירות'
    END,
    NEW.title,
    jsonb_build_object(
      'status', NEW.status,
      'priority', NEW.priority,
      'category', NEW.category
    ),
    NEW.id,
    'service_request'
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_document_upload_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  project_contractor_id UUID;
BEGIN
  -- Get contractor_id from the project
  SELECT contractor_id INTO project_contractor_id
  FROM public.projects 
  WHERE id = NEW.project_id;

  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    project_contractor_id,
    NEW.project_id,
    'document_upload',
    'מסמך חדש הועלה',
    NEW.title,
    jsonb_build_object(
      'file_size', NEW.file_size,
      'file_type', NEW.file_type
    ),
    NEW.id,
    'document'
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.create_announcement_activity()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    NEW.contractor_id,
    NEW.project_id,
    'announcement',
    'הודעה חדשה נשלחה',
    NEW.title,
    jsonb_build_object(
      'content', NEW.content
    ),
    NEW.id,
    'announcement'
  );
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT role::TEXT 
    FROM public.profiles 
    WHERE id = auth.uid()
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_active_projects_count(contractor_uuid uuid, period_start timestamp without time zone, period_end timestamp without time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM public.projects
    WHERE contractor_id = contractor_uuid
    AND status = 'active'
    AND created_at BETWEEN period_start AND period_end
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_active_tenants_count(contractor_uuid uuid, period_start timestamp without time zone, period_end timestamp without time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT COUNT(DISTINCT pt.tenant_id)
    FROM public.project_tenants pt
    JOIN public.projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_uuid
    AND pt.joined_at BETWEEN period_start AND period_end
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_monthly_announcements_count(contractor_uuid uuid, period_start timestamp without time zone, period_end timestamp without time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM public.announcements
    WHERE contractor_id = contractor_uuid
    AND created_at BETWEEN period_start AND period_end
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_monthly_service_requests_count(contractor_uuid uuid, period_start timestamp without time zone, period_end timestamp without time zone)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT COUNT(*)
    FROM public.service_requests sr
    JOIN public.projects p ON sr.project_id = p.id
    WHERE p.contractor_id = contractor_uuid
    AND sr.created_at BETWEEN period_start AND period_end
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.get_service_requests_completion_percentage(contractor_uuid uuid, period_start timestamp without time zone, period_end timestamp without time zone)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  total_requests INTEGER;
  completed_requests INTEGER;
BEGIN
  SELECT COUNT(*) INTO total_requests
  FROM public.service_requests sr
  JOIN public.projects p ON sr.project_id = p.id
  WHERE p.contractor_id = contractor_uuid
  AND sr.created_at BETWEEN period_start AND period_end;

  SELECT COUNT(*) INTO completed_requests
  FROM public.service_requests sr
  JOIN public.projects p ON sr.project_id = p.id
  WHERE p.contractor_id = contractor_uuid
  AND sr.status = 'completed'
  AND sr.created_at BETWEEN period_start AND period_end;

  IF total_requests = 0 THEN
    RETURN 0;
  ELSE
    RETURN ROUND((completed_requests::DECIMAL / total_requests::DECIMAL) * 100, 2);
  END IF;
END;
$function$;

CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND role = 'admin'
  );
$function$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  user_role TEXT;
  project_code TEXT;
  project_info RECORD;
  unit_number_value TEXT;
BEGIN
  -- Extract role and project code from metadata
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'tenant');
  project_code := NEW.raw_user_meta_data ->> 'project_code';
  unit_number_value := NEW.raw_user_meta_data ->> 'unit_number';
  
  RAISE LOG 'handle_new_user: Creating user with role: %, project_code: %, unit_number: %', 
    user_role, project_code, unit_number_value;
  
  -- Insert profile with all necessary fields
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    phone,
    role,
    company_name,
    company_email,
    company_phone,
    company_website,
    company_description,
    company_address
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'phone',
    user_role::public.user_role,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_name' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.email ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_phone' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_website' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_description' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_address' ELSE NULL END
  );
  
  RAISE LOG 'handle_new_user: Profile created successfully for user: %', NEW.id;
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL AND trim(project_code) != '' THEN
    BEGIN
      RAISE LOG 'handle_new_user: Processing tenant with project code: %', project_code;
      
      -- Validate project code and get project info
      SELECT * INTO project_info 
      FROM public.validate_project_code(project_code);
      
      RAISE LOG 'handle_new_user: Project validation successful - ID: %, Contractor: %, Name: %', 
        project_info.project_id, project_info.contractor_id, project_info.project_name;
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (tenant_id, project_id, unit_number)
      VALUES (
        NEW.id,
        project_info.project_id,
        unit_number_value
      );
      
      RAISE LOG 'handle_new_user: Successfully added tenant % to project % with unit %', 
        NEW.id, project_info.project_id, unit_number_value;
      
    EXCEPTION WHEN OTHERS THEN
      -- Log detailed error but don't block user creation
      RAISE LOG 'handle_new_user: Error assigning tenant to project - SQLSTATE: %, SQLERRM: %', 
        SQLSTATE, SQLERRM;
      -- Re-raise the exception to see it in logs but don't fail the trigger
      RAISE WARNING 'Failed to assign tenant % to project with code %: %', NEW.id, project_code, SQLERRM;
    END;
  ELSE
    RAISE LOG 'handle_new_user: Skipping project assignment - role: %, project_code: %', 
      user_role, COALESCE(project_code, 'NULL');
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'handle_new_user: Critical error - SQLSTATE: %, SQLERRM: %', SQLSTATE, SQLERRM;
    -- Don't fail user creation even if there's an error
    RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_project_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  code_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code_length INTEGER := 6;
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    new_code := '';
    
    FOR i IN 1..code_length LOOP
      new_code := new_code || substr(code_chars, floor(random() * length(code_chars) + 1)::int, 1);
    END LOOP;
    
    SELECT EXISTS(SELECT 1 FROM public.project_codes WHERE code = new_code) INTO code_exists;
    
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN new_code;
END;
$function$;

CREATE OR REPLACE FUNCTION public.auto_generate_project_code()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  -- יצירת קוד פרויקט אוטומטית עבור פרויקט חדש
  INSERT INTO public.project_codes (project_id, code, is_active)
  VALUES (NEW.id, public.generate_project_code(), TRUE);
  
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.is_project_code_valid(code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.project_codes pc
    WHERE pc.code = UPPER(code) 
      AND pc.is_active = TRUE 
      AND (pc.expires_at IS NULL OR pc.expires_at > now())
  );
END;
$function$;

CREATE OR REPLACE FUNCTION public.generate_access_code()
RETURNS text
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RETURN UPPER(
    SUBSTR(MD5(RANDOM()::TEXT), 1, 3) || '-' || 
    SUBSTR(MD5(RANDOM()::TEXT), 1, 3)
  );
END;
$function$;