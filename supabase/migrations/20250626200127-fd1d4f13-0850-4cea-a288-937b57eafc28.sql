
-- Create activity_log table
CREATE TABLE public.activity_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX idx_activity_log_user_id ON public.activity_log(user_id);
CREATE INDEX idx_activity_log_project_id ON public.activity_log(project_id);
CREATE INDEX idx_activity_log_action ON public.activity_log(action);
CREATE INDEX idx_activity_log_entity_type ON public.activity_log(entity_type);
CREATE INDEX idx_activity_log_created_at ON public.activity_log(created_at DESC);

-- Enable RLS on activity_log
ALTER TABLE public.activity_log ENABLE ROW LEVEL SECURITY;

-- RLS Policies for activity_log

-- Users can only view their own activity
CREATE POLICY "Users can view their own activity"
ON public.activity_log
FOR SELECT
USING (user_id = auth.uid());

-- Contractors can view activity in their projects
CREATE POLICY "Contractors can view project activity"
ON public.activity_log
FOR SELECT
USING (
  project_id IS NOT NULL AND
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_id AND p.contractor_id = auth.uid()
  )
);

-- Admins can view all activity
CREATE POLICY "Admins can view all activity"
ON public.activity_log
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);

-- Allow inserts from authenticated users (for logging)
CREATE POLICY "Allow activity logging"
ON public.activity_log
FOR INSERT
WITH CHECK (true);

-- Function for logging activity
CREATE OR REPLACE FUNCTION public.log_activity(
  p_user_id UUID,
  p_action TEXT,
  p_entity_type TEXT DEFAULT NULL,
  p_entity_id UUID DEFAULT NULL,
  p_project_id UUID DEFAULT NULL,
  p_details JSONB DEFAULT NULL
) RETURNS VOID AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to trigger activity logging for service requests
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

-- Function to trigger activity logging for responses
CREATE OR REPLACE FUNCTION public.log_response_activity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- Function to trigger activity logging for announcements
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

-- Create triggers for activity logging
CREATE TRIGGER service_request_activity_trigger
  AFTER INSERT OR UPDATE ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.log_service_request_activity();

CREATE TRIGGER response_activity_trigger
  AFTER INSERT ON public.service_request_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.log_response_activity();

CREATE TRIGGER announcement_activity_trigger
  AFTER INSERT ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.log_announcement_activity();
