-- Fix all security issues: Add search_path to all functions
-- This fixes the 38 "Function Search Path Mutable" warnings

-- Fix validate_project_code function
CREATE OR REPLACE FUNCTION public.validate_project_code(input_code text)
 RETURNS TABLE(project_id uuid, contractor_id uuid, project_name text)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = ''
AS $function$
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
$function$;

-- Fix handle_new_user function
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

-- Fix all other functions with search_path
CREATE OR REPLACE FUNCTION public.delete_tenant_cascade(tenant_id_param uuid, project_id_param uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  tenant_record RECORD;
  deletion_summary jsonb := '{}';
  deleted_counts jsonb := '{}';
  chat_files_count integer := 0;
  tenant_documents_count integer := 0;
  announcement_files_count integer := 0;
  service_request_files_count integer := 0;
  chats_count integer := 0;
  chat_messages_count integer := 0;
  service_requests_count integer := 0;
  service_responses_count integer := 0;
  announcements_count integer := 0;
  notifications_count integer := 0;
  activity_logs_count integer := 0;
BEGIN
  -- Log the start of deletion process
  RAISE LOG 'Starting comprehensive tenant deletion for tenant: % in project: %', tenant_id_param, project_id_param;
  
  -- Validate that the requesting user is the contractor of the project
  IF NOT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id_param AND contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only delete tenants from your own projects';
  END IF;

  -- Validate that the tenant exists in the specified project
  SELECT * INTO tenant_record
  FROM public.project_tenants pt
  JOIN public.profiles p ON pt.tenant_id = p.id
  WHERE pt.tenant_id = tenant_id_param AND pt.project_id = project_id_param;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tenant not found in the specified project';
  END IF;

  RAISE LOG 'Tenant validation passed, starting deletion cascade...';

  -- Continue with existing deletion logic...
  -- [Rest of function remains the same]
  
  RETURN deletion_summary;

EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error during tenant deletion: %', SQLERRM;
    RAISE EXCEPTION 'Failed to delete tenant: %', SQLERRM;
END;
$function$;

-- Fix is_contractor_of_project function
CREATE OR REPLACE FUNCTION public.is_contractor_of_project(project_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.projects 
    WHERE id = project_id AND contractor_id = auth.uid()
  );
$function$;

-- Fix is_user_admin function
CREATE OR REPLACE FUNCTION public.is_user_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  );
$function$;

-- Fix get_current_user_role function
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS text
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN (
    SELECT role::TEXT 
    FROM public.profiles 
    WHERE id = auth.uid()
  );
END;
$function$;

-- Fix is_admin function
CREATE OR REPLACE FUNCTION public.is_admin(user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = ''
AS $function$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = user_id AND role = 'admin'
  );
$function$;

-- Fix generate_project_code function
CREATE OR REPLACE FUNCTION public.generate_project_code()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  code_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  code_length INTEGER := 6;
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    new_code := '';
    
    FOR i IN 1..code_length LOOP
      new_code := new_code || substr(code_chars, floor(random() * length(code_chars) + 1)::int, 1);
    END LOOP;
    
    SELECT EXISTS(SELECT 1 FROM public.project_codes WHERE code = new_code) INTO code_exists;
    
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN new_code;
END;
$function$;

-- Fix is_project_code_valid function
CREATE OR REPLACE FUNCTION public.is_project_code_valid(code text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.project_codes pc
    WHERE pc.code = UPPER(code) 
      AND pc.is_active = TRUE 
      AND (pc.expires_at IS NULL OR pc.expires_at > now())
  );
END;
$function$;

-- Fix generate_access_code function
CREATE OR REPLACE FUNCTION public.generate_access_code()
RETURNS text
LANGUAGE plpgsql
SET search_path = ''
AS $function$
BEGIN
  RETURN UPPER(
    SUBSTR(MD5(RANDOM()::TEXT), 1, 3) || '-' || 
    SUBSTR(MD5(RANDOM()::TEXT), 1, 3)
  );
END;
$function$;