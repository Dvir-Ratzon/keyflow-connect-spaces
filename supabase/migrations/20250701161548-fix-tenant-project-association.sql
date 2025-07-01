
-- Fix the handle_new_user function to ensure proper tenant-project association
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
DECLARE
  user_role TEXT;
  project_code TEXT;
  project_info RECORD;
  unit_number_value TEXT;
BEGIN
  -- Extract role and project code from metadata
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'tenant');
  project_code := NEW.raw_user_meta_data ->> 'project_code';
  unit_number_value := NEW.raw_user_meta_data ->> 'unit_number';
  
  RAISE LOG 'handle_new_user: Creating user with role: %, project_code: %, unit_number: %', 
    user_role, project_code, unit_number_value;
  
  -- Insert profile with all necessary fields
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    phone,
    role,
    company_name,
    company_email,
    company_phone,
    company_website,
    company_description,
    company_address
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'phone',
    user_role::public.user_role,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_name' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.email ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_phone' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_website' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_description' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_address' ELSE NULL END
  );
  
  RAISE LOG 'handle_new_user: Profile created successfully for user: %', NEW.id;
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL AND trim(project_code) != '' THEN
    BEGIN
      RAISE LOG 'handle_new_user: Processing tenant with project code: %', project_code;
      
      -- Validate project code and get project info
      SELECT * INTO project_info 
      FROM public.validate_project_code(project_code);
      
      RAISE LOG 'handle_new_user: Project validation successful - ID: %, Contractor: %, Name: %', 
        project_info.project_id, project_info.contractor_id, project_info.project_name;
      
      -- Add tenant to project
      INSERT INTO public.project_tenants (tenant_id, project_id, unit_number)
      VALUES (
        NEW.id,
        project_info.project_id,
        unit_number_value
      );
      
      RAISE LOG 'handle_new_user: Successfully added tenant % to project % with unit %', 
        NEW.id, project_info.project_id, unit_number_value;
      
    EXCEPTION WHEN OTHERS THEN
      -- Log detailed error but don't block user creation
      RAISE LOG 'handle_new_user: Error assigning tenant to project - SQLSTATE: %, SQLERRM: %', 
        SQLSTATE, SQLERRM;
      -- Re-raise the exception to see it in logs but don't fail the trigger
      RAISE WARNING 'Failed to assign tenant % to project with code %: %', NEW.id, project_code, SQLERRM;
    END;
  ELSE
    RAISE LOG 'handle_new_user: Skipping project assignment - role: %, project_code: %', 
      user_role, COALESCE(project_code, 'NULL');
  END IF;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'handle_new_user: Critical error - SQLSTATE: %, SQLERRM: %', SQLSTATE, SQLERRM;
    -- Don't fail user creation even if there's an error
    RETURN NEW;
END;
$$;

-- Ensure the trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
