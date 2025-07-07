
-- עדכון מקיף של פונקציות המחיקה עם לוגים מפורטים ובדיקות רשאות

-- תחילה, נוסיף פונקציה עזר לבדיקת רשאות קבלן
CREATE OR REPLACE FUNCTION public.verify_contractor_tenant_access(
  contractor_id_param uuid, 
  tenant_id_param uuid, 
  project_id_param uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RAISE LOG '🔍 Checking contractor access: contractor=%, tenant=%, project=%', 
    contractor_id_param, tenant_id_param, project_id_param;
  
  -- בדיקה שהקבלן הוא בעלים של הפרויקט והדייר נמצא בפרויקט
  RETURN EXISTS (
    SELECT 1 
    FROM public.projects p
    JOIN public.project_tenants pt ON p.id = pt.project_id
    WHERE p.contractor_id = contractor_id_param 
    AND pt.tenant_id = tenant_id_param 
    AND pt.project_id = project_id_param
  );
END;
$$;

-- עדכון פונקציית מחיקת דייר בודד עם לוגים מפורטים
CREATE OR REPLACE FUNCTION public.delete_tenant_from_project(
  tenant_id_param uuid, 
  project_id_param uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_contractor_id uuid;
  tenant_exists boolean;
  project_exists boolean;
BEGIN
  RAISE LOG '🚀 Starting delete_tenant_from_project: tenant_id=%, project_id=%', 
    tenant_id_param, project_id_param;
  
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
    RAISE EXCEPTION 'Unauthorized: You can only delete tenants from your own projects';
  END IF;
  
  RAISE LOG '✅ Authorization check passed for contractor: %', auth.uid();
  
  -- בדיקה שהדייר קיים בפרויקט
  SELECT EXISTS (
    SELECT 1 FROM public.project_tenants 
    WHERE tenant_id = tenant_id_param AND project_id = project_id_param
  ) INTO tenant_exists;
  
  IF NOT tenant_exists THEN
    RAISE LOG '❌ Tenant % not found in project %', tenant_id_param, project_id_param;
    RAISE EXCEPTION 'Tenant not found in project: tenant=%, project=%', tenant_id_param, project_id_param;
  END IF;
  
  RAISE LOG '✅ Tenant exists in project: tenant=%, project=%', tenant_id_param, project_id_param;
  
  -- התחלת תהליך המחיקה
  RAISE LOG '🗑️ Starting deletion process...';
  
  -- מחיקת פניות שירות של הדייר בפרויקט
  DELETE FROM public.service_requests 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  RAISE LOG '✅ Deleted service requests for tenant % in project %', tenant_id_param, project_id_param;

  -- מחיקת הודעות המיועדות לדייר ספציפי
  DELETE FROM public.announcements 
  WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param;
  RAISE LOG '✅ Deleted announcements for tenant % in project %', tenant_id_param, project_id_param;

  -- מחיקת הדייר מהפרויקט
  DELETE FROM public.project_tenants 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;
  RAISE LOG '✅ Deleted tenant from project_tenants: tenant=%, project=%', tenant_id_param, project_id_param;

  -- מחיקת הפרופיל של הדייר
  DELETE FROM public.profiles WHERE id = tenant_id_param;
  RAISE LOG '✅ Deleted tenant profile: %', tenant_id_param;

  RAISE LOG '🎉 Successfully completed tenant deletion process';
  
  -- החזרת רשימת הדייר שנמחק בפורמט JSON
  RETURN jsonb_build_object(
    'deleted_tenant_ids', 
    ARRAY[tenant_id_param]
  );
END;
$$;

-- עדכון פונקציית מחיקת פרויקט עם לוגים מפורטים
CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  tenant_ids_to_delete uuid[];
  current_contractor_id uuid;
  project_exists boolean;
BEGIN
  RAISE LOG '🚀 Starting delete_project_cascade: project_id=%', project_id_param;
  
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

  -- התחלת תהליך המחיקה
  RAISE LOG '🗑️ Starting project deletion process...';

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
  
  -- מחיקת הפרויקט עצמו
  DELETE FROM public.projects WHERE id = project_id_param;
  RAISE LOG '✅ Deleted project %', project_id_param;

  RAISE LOG '🎉 Successfully completed project deletion process';

  -- החזרת רשימת הדיירים שנמחקו בפורמט JSON
  RETURN jsonb_build_object(
    'deleted_tenant_ids', 
    COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[])
  );
END;
$$;
