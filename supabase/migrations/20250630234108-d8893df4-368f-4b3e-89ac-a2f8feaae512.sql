
-- Drop the existing function first
DROP FUNCTION IF EXISTS public.validate_project_code(text);

-- Create the function again with the correct parameter name
CREATE OR REPLACE FUNCTION public.validate_project_code(input_code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID, project_name TEXT) AS $$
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
$$ LANGUAGE plpgsql SECURITY DEFINER;
