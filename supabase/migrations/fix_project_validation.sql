
-- Fix the validate_project_code function to use project_codes table
CREATE OR REPLACE FUNCTION public.validate_project_code(code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(code) 
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', code;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
