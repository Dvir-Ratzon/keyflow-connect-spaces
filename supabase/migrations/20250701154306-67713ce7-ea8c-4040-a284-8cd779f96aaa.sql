
-- עדכון פונקציית handle_new_user לשמירה נכונה של מספר הטלפון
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
  
  RAISE LOG 'Creating user with role: %, project_code: %, phone: %', user_role, project_code, NEW.raw_user_meta_data ->> 'phone';
  
  -- Insert profile with all fields including phone
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
    phone,
    role,
    company_name,
    company_website,
    company_description,
    company_phone,
    company_address
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'phone', -- שמירת מספר הטלפון
    user_role::public.user_role,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_name' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_website' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_description' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_phone' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_address' ELSE NULL END
  );
  
  RAISE LOG 'Profile created for user: % with phone: %', NEW.id, NEW.raw_user_meta_data ->> 'phone';
  
  -- If tenant with project code, validate and assign to project
  IF user_role = 'tenant' AND project_code IS NOT NULL THEN
    BEGIN
      RAISE LOG 'Attempting to validate project code: %', project_code;
      
      -- Validate project code using project_codes table only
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
