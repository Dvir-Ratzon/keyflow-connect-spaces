
-- עדכון פונקציית מחיקת פרויקט להחזיר JSON במקום TABLE
CREATE OR REPLACE FUNCTION public.delete_project_cascade(project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  tenant_ids_to_delete uuid[];
BEGIN
  -- בדיקה שהמשתמש הוא הקבלן של הפרויקט
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id_param AND contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete your own projects';
  END IF;

  -- איסוף רשימת דיירים לפני המחיקה
  SELECT ARRAY_AGG(DISTINCT pt.tenant_id)
  INTO tenant_ids_to_delete
  FROM public.project_tenants pt
  WHERE pt.project_id = project_id_param;

  -- מחיקת הודעות
  DELETE FROM public.announcements WHERE project_id = project_id_param;
  
  -- מחיקת פניות שירות
  DELETE FROM public.service_requests WHERE project_id = project_id_param;
  
  -- מחיקת דיירי פרויקט
  DELETE FROM public.project_tenants WHERE project_id = project_id_param;
  
  -- מחיקת קודי פרויקט
  DELETE FROM public.project_codes WHERE project_id = project_id_param;
  
  -- מחיקת הפרויקט עצמו
  DELETE FROM public.projects WHERE id = project_id_param;

  -- החזרת רשימת הדיירים שנמחקו בפורמט JSON
  RETURN jsonb_build_object(
    'deleted_tenant_ids', 
    COALESCE(tenant_ids_to_delete, ARRAY[]::uuid[])
  );
END;
$$;

-- עדכון פונקציית מחיקת דייר בודד להחזיר JSON
CREATE OR REPLACE FUNCTION public.delete_tenant_from_project(tenant_id_param uuid, project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- בדיקה שהמשתמש הוא הקבלן של הפרויקט
  IF NOT EXISTS (
    SELECT 1 FROM public.projects p
    JOIN public.project_tenants pt ON p.id = pt.project_id
    WHERE p.contractor_id = auth.uid() 
    AND pt.tenant_id = tenant_id_param 
    AND pt.project_id = project_id_param
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete tenants from your own projects';
  END IF;

  -- מחיקת פניות שירות של הדייר בפרויקט
  DELETE FROM public.service_requests 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;

  -- מחיקת הודעות המיועדות לדייר ספציפי
  DELETE FROM public.announcements 
  WHERE target_tenant_id = tenant_id_param AND project_id = project_id_param;

  -- מחיקת הדייר מהפרויקט
  DELETE FROM public.project_tenants 
  WHERE tenant_id = tenant_id_param AND project_id = project_id_param;

  -- מחיקת הפרופיל של הדייר
  DELETE FROM public.profiles WHERE id = tenant_id_param;

  -- החזרת רשימת הדייר שנמחק בפורמט JSON
  RETURN jsonb_build_object(
    'deleted_tenant_ids', 
    ARRAY[tenant_id_param]
  );
END;
$$;
