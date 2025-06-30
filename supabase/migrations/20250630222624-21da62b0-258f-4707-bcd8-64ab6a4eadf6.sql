
-- Update the handle_new_user function to populate company branding fields for contractors
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  user_role TEXT;
  project_code TEXT;
  project_info RECORD;
BEGIN
  -- Extract role and project code from metadata
  user_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'tenant');
  project_code := NEW.raw_user_meta_data ->> 'project_code';
  
  -- Insert profile with company fields for contractors
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    role,
    phone,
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
    user_role::public.user_role,
    NEW.raw_user_meta_data ->> 'phone',
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_name' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_email' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_phone' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_website' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_description' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_address' ELSE NULL END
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
