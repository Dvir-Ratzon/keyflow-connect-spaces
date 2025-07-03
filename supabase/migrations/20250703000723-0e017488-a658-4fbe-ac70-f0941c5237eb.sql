
-- Update the function to return apartment_number
CREATE OR REPLACE FUNCTION public.get_tenant_profiles_for_contractor(contractor_id_param uuid, tenant_ids uuid[])
 RETURNS TABLE(id uuid, full_name text, email text, phone text, created_at timestamp with time zone, role user_role, apartment_number text)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
  -- Verify the contractor has access to these tenants through their projects
  IF NOT EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_id_param
    AND pt.tenant_id = ANY(tenant_ids)
  ) THEN
    RAISE EXCEPTION 'Unauthorized access to tenant profiles';
  END IF;

  -- Return tenant profiles that the contractor has access to
  RETURN QUERY
  SELECT 
    pr.id,
    pr.full_name,
    pr.email,
    pr.phone,
    pr.created_at,
    pr.role,
    pr.apartment_number
  FROM profiles pr
  WHERE pr.id = ANY(tenant_ids)
  AND EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE p.contractor_id = contractor_id_param
    AND pt.tenant_id = pr.id
  );
END;
$function$;
