
-- תיקון שגיאת ה-view - הסרת RLS policies מ-views
-- יצירת view מורכב לנתונים סטטיסטיים של קבלנים (ללא RLS)
CREATE OR REPLACE VIEW public.contractor_dashboard_stats AS
SELECT 
  p.contractor_id,
  COUNT(DISTINCT p.id) as total_projects,
  COUNT(DISTINCT pt.tenant_id) as total_tenants,
  COUNT(DISTINCT sr.id) as total_service_requests,
  COUNT(DISTINCT CASE WHEN sr.status = 'completed' THEN sr.id END) as completed_requests,
  COUNT(DISTINCT CASE WHEN sr.status = 'pending' THEN sr.id END) as pending_requests,
  COUNT(DISTINCT a.id) as total_announcements,
  AVG(tf.rating) as avg_feedback_rating,
  COUNT(DISTINCT td.id) as total_documents
FROM public.projects p
LEFT JOIN public.project_tenants pt ON p.id = pt.project_id
LEFT JOIN public.service_requests sr ON p.id = sr.project_id
LEFT JOIN public.announcements a ON p.id = a.project_id
LEFT JOIN public.tenant_feedback tf ON p.contractor_id = tf.contractor_id
LEFT JOIN public.tenant_documents td ON p.id = td.project_id
GROUP BY p.contractor_id;

-- יצירת פונקציה לקבלת סטטיסטיקות קבלן (במקום view עם RLS)
CREATE OR REPLACE FUNCTION public.get_contractor_dashboard_stats(contractor_uuid UUID)
RETURNS TABLE(
  total_projects BIGINT,
  total_tenants BIGINT,
  total_service_requests BIGINT,
  completed_requests BIGINT,
  pending_requests BIGINT,
  total_announcements BIGINT,
  avg_feedback_rating NUMERIC,
  total_documents BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
    AVG(tf.rating) as avg_feedback_rating,
    COUNT(DISTINCT td.id) as total_documents
  FROM public.projects p
  LEFT JOIN public.project_tenants pt ON p.id = pt.project_id
  LEFT JOIN public.service_requests sr ON p.id = sr.project_id
  LEFT JOIN public.announcements a ON p.id = a.project_id
  LEFT JOIN public.tenant_feedback tf ON p.contractor_id = tf.contractor_id
  LEFT JOIN public.tenant_documents td ON p.id = td.project_id
  WHERE p.contractor_id = contractor_uuid;
END;
$$;

-- יצירת פונקציה נוספת לניקוי CSV ישן
CREATE OR REPLACE FUNCTION public.cleanup_old_csv_imports()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.csv_import_temp 
  WHERE created_at < (NOW() - INTERVAL '30 days');
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;
