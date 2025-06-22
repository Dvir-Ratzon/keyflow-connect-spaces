
-- תיקון פונקציית אימות קוד הפרויקט לעבוד עם access_code
CREATE OR REPLACE FUNCTION public.validate_project_code(code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id
  FROM public.projects p
  WHERE p.access_code = code
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid project code: %', code;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- עדכון פונקציית handle_new_user לטיפול טוב יותר בשגיאות ולוגים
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
  
  RAISE LOG 'Creating user with role: %, project_code: %', user_role, project_code;
  
  -- Insert profile
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    user_role::public.user_role
  );
  
  RAISE LOG 'Profile created for user: %', NEW.id;
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL THEN
    BEGIN
      RAISE LOG 'Attempting to validate project code: %', project_code;
      
      -- Validate project code and get project info
      SELECT * INTO project_info 
      FROM public.validate_project_code(project_code);
      
      RAISE LOG 'Project validated, ID: %, Contractor: %', project_info.project_id, project_info.contractor_id;
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (tenant_id, project_id, unit_number)
      VALUES (
        NEW.id,
        project_info.project_id,
        NEW.raw_user_meta_data ->> 'unit_number'
      );
      
      RAISE LOG 'Tenant assigned to project successfully';
      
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
