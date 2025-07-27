-- Create security audit table for tracking security events
CREATE TABLE IF NOT EXISTS public.security_audit (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  event_type TEXT NOT NULL,
  event_details JSONB DEFAULT '{}',
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE public.security_audit ENABLE ROW LEVEL SECURITY;

-- Create policies for security audit
CREATE POLICY "Admins can view all security events" 
ON public.security_audit 
FOR SELECT 
USING (is_user_admin());

-- Create policy for system to insert security events
CREATE POLICY "System can insert security events" 
ON public.security_audit 
FOR INSERT 
WITH CHECK (true);

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_security_audit_user_id ON public.security_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_security_audit_event_type ON public.security_audit(event_type);
CREATE INDEX IF NOT EXISTS idx_security_audit_created_at ON public.security_audit(created_at);

-- Update project code validation function to be more secure
CREATE OR REPLACE FUNCTION public.validate_project_code_secure(input_code text)
RETURNS TABLE(project_id uuid, contractor_id uuid, project_name text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
BEGIN
  -- Input validation
  IF input_code IS NULL OR LENGTH(trim(input_code)) = 0 THEN
    RAISE EXCEPTION 'Project code is required';
  END IF;
  
  -- Format validation
  IF NOT (trim(upper(input_code)) ~ '^[A-Z0-9]{3}-[A-Z0-9]{3}$') THEN
    RAISE EXCEPTION 'Invalid project code format. Expected format: ABC-123';
  END IF;
  
  RETURN QUERY
  SELECT p.id, p.contractor_id, p.name
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(trim(input_code))
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', input_code;
  END IF;
END;
$function$;