
-- Update service_requests table with new fields
ALTER TABLE public.service_requests 
ADD COLUMN estimated_completion_date DATE,
ADD COLUMN actual_completion_date DATE,
ADD COLUMN cost_estimate DECIMAL(10,2),
ADD COLUMN actual_cost DECIMAL(10,2),
ADD COLUMN internal_notes TEXT,
ADD COLUMN tenant_notes TEXT;

-- Update project_codes table with new fields
ALTER TABLE public.project_codes
ADD COLUMN max_tenants INTEGER DEFAULT 100,
ADD COLUMN current_tenants INTEGER DEFAULT 0,
ADD COLUMN description TEXT,
ADD COLUMN is_public BOOLEAN DEFAULT FALSE;

-- Update profiles table with new fields
ALTER TABLE public.profiles
ADD COLUMN preferred_language TEXT DEFAULT 'he',
ADD COLUMN timezone TEXT DEFAULT 'Asia/Jerusalem',
ADD COLUMN last_login_at TIMESTAMP WITH TIME ZONE;

-- Add performance indexes
CREATE INDEX idx_service_requests_project_status ON public.service_requests(project_id, status);
CREATE INDEX idx_service_requests_tenant_created ON public.service_requests(tenant_id, created_at DESC);
CREATE INDEX idx_notifications_user_read ON public.notifications(user_id, is_read);
CREATE INDEX idx_activity_log_user_created ON public.activity_log(user_id, created_at DESC);

-- Function to update current_tenants count in project_codes
CREATE OR REPLACE FUNCTION public.update_project_code_tenant_count()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
$$;

-- Create trigger to automatically update tenant count
CREATE TRIGGER update_tenant_count_trigger
  AFTER INSERT OR DELETE ON public.project_tenants
  FOR EACH ROW
  EXECUTE FUNCTION public.update_project_code_tenant_count();

-- Update last_login_at when user logs in (modify existing log_activity function)
CREATE OR REPLACE FUNCTION public.update_last_login()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update last login time for login activities
  IF NEW.action = 'user_login' THEN
    UPDATE public.profiles 
    SET last_login_at = NEW.created_at 
    WHERE id = NEW.user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for updating last login
CREATE TRIGGER update_last_login_trigger
  AFTER INSERT ON public.activity_log
  FOR EACH ROW
  EXECUTE FUNCTION public.update_last_login();
