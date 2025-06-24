
-- Remove access_code column from projects table
ALTER TABLE public.projects DROP COLUMN IF EXISTS access_code;

-- Update validate_project_code function to only use project_codes table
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

-- Update handle_new_user function to work with project_codes table only
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  user_role TEXT;
  project_code TEXT;
  project_info RECORD;
BEGIN
  -- Extract role and project code from metadata
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'tenant');
  project_code := NEW.raw_user_meta_data ->> 'project_code';
  
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    user_role::public.user_role
  );
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL THEN
    BEGIN
      -- Validate project code using project_codes table only
      SELECT * INTO project_info 
      FROM public.validate_project_code(project_code);
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (tenant_id, project_id, unit_number)
      VALUES (
        NEW.id,
        project_info.project_id,
        NEW.raw_user_meta_data ->> 'unit_number'
      );
      
    EXCEPTION WHEN OTHERS THEN
      -- Log error but don't block user creation
      RAISE LOG 'Error assigning tenant to project: %', SQLERRM;
    END;
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error in handle_new_user: %', SQLERRM;
    RETURN NEW;
END;
$$;
