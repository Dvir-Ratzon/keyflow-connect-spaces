
-- עדכון מקיף של פונקציית מחיקת פרויקט כולל מחיקת דיירים לצמיתות
CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  tenant_ids_to_delete uuid[];
  current_contractor_id uuid;
  project_exists boolean;
  chat_files_count integer := 0;
  tenant_docs_count integer := 0;
  announcement_files_count integer := 0;
  service_files_count integer := 0;
  tenant_record RECORD;
  profiles_deleted_count integer := 0;
BEGIN
  RAISE LOG '🚀 Starting comprehensive project deletion process for project: %', project_id_param;
  
  -- בדיקה שהמשתמש מחובר
  IF auth.uid() IS NULL THEN
    RAISE LOG '❌ No authenticated user found';
    RAISE EXCEPTION 'Authentication required';
  END IF;
  
  RAISE LOG '👤 Current user: %', auth.uid();
  
  -- בדיקה שהפרויקט קיים ושייך לקבלן הנוכחי
  SELECT contractor_id INTO current_contractor_id
  FROM public.projects 
  WHERE id = project_id_param;
  
  IF current_contractor_id IS NULL THEN
    RAISE LOG '❌ Project not found: %', project_id_param;
    RAISE EXCEPTION 'Project not found: %', project_id_param;
  END IF;
  
  project_exists := true;
  RAISE LOG '✅ Project exists: %, owned by: %', project_id_param, current_contractor_id;
  
  -- בדיקה שהמשתמש הנוכחי הוא הקבלן של הפרויקט
  IF current_contractor_id != auth.uid() THEN
    RAISE LOG '❌ Unauthorized: user % is not contractor % of project %', 
      auth.uid(), current_contractor_id, project_id_param;
    RAISE EXCEPTION 'Unauthorized: You can only delete your own projects';
  END IF;
  
  RAISE LOG '✅ Authorization check passed for contractor: %', auth.uid();

  -- איסוף רשימת דיירים לפני המחיקה
  SELECT ARRAY_AGG(DISTINCT pt.tenant_id)
  INTO tenant_ids_to_delete
  FROM public.project_tenants pt
  WHERE pt.project_id = project_id_param;

  RAISE LOG '📋 Found % tenants to delete: %', 
    COALESCE(array_length(tenant_ids_to_delete, 1), 0), 
    COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[]);

  -- התחלת תהליך המחיקה המקיף
  RAISE LOG '🗑️ Starting comprehensive deletion process...';

  -- מחיקת קבצי צ'אט
  SELECT COUNT(*) INTO chat_files_count
  FROM public.chat_message_files cmf
  JOIN public.chats c ON cmf.chat_id = c.id
  WHERE c.project_id = project_id_param;
  
  DELETE FROM public.chat_message_files 
  WHERE chat_id IN (
    SELECT id FROM public.chats WHERE project_id = project_id_param
  );
  RAISE LOG '✅ Deleted % chat message files', chat_files_count;

  -- מחיקת הודעות צ'אט
  DELETE FROM public.chat_messages 
  WHERE chat_id IN (
    SELECT id FROM public.chats WHERE project_id = project_id_param
  );
  RAISE LOG '✅ Deleted chat messages for project %', project_id_param;

  -- מחיקת צ'אטים
  DELETE FROM public.chats WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted chats for project %', project_id_param;

  -- מחיקת התראות לדיירים
  DELETE FROM public.notifications 
  WHERE user_id = ANY(COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[]));
  RAISE LOG '✅ Deleted notifications for tenants in project %', project_id_param;

  -- מחיקת מסמכי דיירים
  SELECT COUNT(*) INTO tenant_docs_count
  FROM public.tenant_documents 
  WHERE project_id = project_id_param;
  
  DELETE FROM public.tenant_documents WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted % tenant documents for project %', tenant_docs_count, project_id_param;

  -- מחיקת תיקיות דיירים
  DELETE FROM public.tenant_folders WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted tenant folders for project %', project_id_param;

  -- מחיקת רשומות פעילות
  DELETE FROM public.activity_log WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted activity log entries for project %', project_id_param;

  -- מחיקת קבצי תגובות לפניות שירות
  SELECT COUNT(*) INTO service_files_count
  FROM public.service_request_response_files srrf
  JOIN public.service_request_responses srr ON srrf.response_id = srr.id
  JOIN public.service_requests sr ON srr.service_request_id = sr.id
  WHERE sr.project_id = project_id_param;

  DELETE FROM public.service_request_response_files 
  WHERE response_id IN (
    SELECT srr.id 
    FROM public.service_request_responses srr
    JOIN public.service_requests sr ON srr.service_request_id = sr.id
    WHERE sr.project_id = project_id_param
  );
  RAISE LOG '✅ Deleted % service request response files', service_files_count;

  -- מחיקת תגובות לפניות שירות
  DELETE FROM public.service_request_responses 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests WHERE project_id = project_id_param
  );
  RAISE LOG '✅ Deleted service request responses for project %', project_id_param;

  -- מחיקת קבצי פניות שירות
  DELETE FROM public.service_request_files 
  WHERE service_request_id IN (
    SELECT id FROM public.service_requests WHERE project_id = project_id_param
  );
  RAISE LOG '✅ Deleted service request files for project %', project_id_param;

  -- מחיקת קבצי הודעות
  SELECT COUNT(*) INTO announcement_files_count
  FROM public.announcement_files 
  WHERE announcement_id IN (
    SELECT id FROM public.announcements WHERE project_id = project_id_param
  );

  DELETE FROM public.announcement_files 
  WHERE announcement_id IN (
    SELECT id FROM public.announcements WHERE project_id = project_id_param
  );
  RAISE LOG '✅ Deleted % announcement files', announcement_files_count;

  -- מחיקת הודעות
  DELETE FROM public.announcements WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted announcements for project %', project_id_param;
  
  -- מחיקת פניות שירות
  DELETE FROM public.service_requests WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted service requests for project %', project_id_param;
  
  -- מחיקת דיירי פרויקט
  DELETE FROM public.project_tenants WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted project tenants for project %', project_id_param;
  
  -- מחיקת קודי פרויקט
  DELETE FROM public.project_codes WHERE project_id = project_id_param;
  RAISE LOG '✅ Deleted project codes for project %', project_id_param;

  -- מחיקת פרופילי דיירים (רק אם הם לא משוייכים לפרויקטים אחרים)
  FOR tenant_record IN 
    SELECT unnest(COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[])) as tenant_id
  LOOP
    -- בדיקה אם הדייר משוייך לפרויקטים אחרים
    IF NOT EXISTS (
      SELECT 1 FROM public.project_tenants 
      WHERE tenant_id = tenant_record.tenant_id 
      AND project_id != project_id_param
    ) THEN
      -- מחיקת הפרופיל רק אם הדייר לא משוייך לפרויקטים אחרים
      DELETE FROM public.profiles 
      WHERE id = tenant_record.tenant_id AND role = 'tenant';
      
      IF FOUND THEN
        profiles_deleted_count := profiles_deleted_count + 1;
        RAISE LOG '✅ Deleted tenant profile: %', tenant_record.tenant_id;
      END IF;
    ELSE
      RAISE LOG 'ℹ️ Tenant profile % preserved - associated with other projects', tenant_record.tenant_id;
    END IF;
  END LOOP;

  RAISE LOG '✅ Deleted % tenant profiles', profiles_deleted_count;
  
  -- מחיקת הפרויקט עצמו
  DELETE FROM public.projects WHERE id = project_id_param;
  RAISE LOG '✅ Deleted project %', project_id_param;

  RAISE LOG '🎉 Successfully completed comprehensive project deletion process';
  RAISE LOG '📊 Deletion summary: % tenants, % profiles deleted, % chat files, % tenant docs, % announcement files, % service files', 
    COALESCE(array_length(tenant_ids_to_delete, 1), 0), 
    profiles_deleted_count, chat_files_count, tenant_docs_count, announcement_files_count, service_files_count;

  -- החזרת רשימת הדיירים שנמחקו בפורמט JSON
  RETURN jsonb_build_object(
    'deleted_tenant_ids', 
    COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[]),
    'files_deleted', jsonb_build_object(
      'chat_files', chat_files_count,
      'tenant_documents', tenant_docs_count,
      'announcement_files', announcement_files_count,
      'service_request_files', service_files_count
    ),
    'profiles_deleted', profiles_deleted_count
  );
END;
$$;
