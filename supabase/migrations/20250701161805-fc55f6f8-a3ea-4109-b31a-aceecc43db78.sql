
-- ✅ שלב 4: הוספת RLS policies לטבלאות החדשות

-- RLS עבור activity_log
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own activity"
ON public.activity_log
FOR SELECT
TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Contractors can view project activity"
ON public.activity_log
FOR SELECT
TO authenticated
USING (
  project_id IN (
    SELECT id FROM public.projects WHERE contractor_id = auth.uid()
  )
);

CREATE POLICY "System can insert activity logs"
ON public.activity_log
FOR INSERT
TO authenticated
WITH CHECK (true);

-- RLS עבור message_templates
ALTER TABLE public.message_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Contractors can manage their templates"
ON public.message_templates
FOR ALL
TO authenticated
USING (contractor_id = auth.uid())
WITH CHECK (contractor_id = auth.uid());

-- RLS עבור tenant_feedback
ALTER TABLE public.tenant_feedback ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenants can create feedback"
ON public.tenant_feedback
FOR INSERT
TO authenticated
WITH CHECK (tenant_id = auth.uid());

CREATE POLICY "Tenants can view their feedback"
ON public.tenant_feedback
FOR SELECT
TO authenticated
USING (tenant_id = auth.uid());

CREATE POLICY "Contractors can view feedback for their projects"
ON public.tenant_feedback
FOR SELECT
TO authenticated
USING (contractor_id = auth.uid());

-- ✅ שלב 5: פונקציות עזר ושיפורים

-- פונקציה לרישום פעילות
CREATE OR REPLACE FUNCTION public.log_activity(
  p_user_id UUID,
  p_action TEXT,
  p_entity_type TEXT DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL,
  p_project_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT NULL
) RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- פונקציה לניקוי אוטומטי של csv_import_temp
CREATE OR REPLACE FUNCTION public.cleanup_csv_import_temp()
RETURNS INTEGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  deleted_count INTEGER;
BEGIN
  DELETE FROM public.csv_import_temp 
  WHERE created_at < (NOW() - INTERVAL '7 days');
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

-- טריגרים לרישום פעילות אוטומטי
CREATE OR REPLACE FUNCTION public.log_service_request_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- יצירת הטריגר
DROP TRIGGER IF EXISTS service_request_activity_trigger ON public.service_requests;
CREATE TRIGGER service_request_activity_trigger
  AFTER INSERT OR UPDATE ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.log_service_request_activity();

-- טריגר לרישום פעילות הודעות
CREATE OR REPLACE FUNCTION public.log_announcement_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

DROP TRIGGER IF EXISTS announcement_activity_trigger ON public.announcements;
CREATE TRIGGER announcement_activity_trigger
  AFTER INSERT ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.log_announcement_activity();

-- טריגר לעדכון updated_at אוטומטי
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- הוספת טריגר לטבלת message_templates
DROP TRIGGER IF EXISTS update_message_templates_updated_at ON public.message_templates;
CREATE TRIGGER update_message_templates_updated_at
  BEFORE UPDATE ON public.message_templates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
