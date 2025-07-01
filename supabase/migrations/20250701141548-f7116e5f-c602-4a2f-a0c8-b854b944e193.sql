-- Create a function to allow contractors to fetch their tenants' profiles
CREATE OR REPLACE FUNCTION get_tenant_profiles_for_contractor(
  contractor_id_param UUID,
  tenant_ids UUID[]
)
RETURNS TABLE (
  id UUID,
  full_name TEXT,
  email TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ,
  role user_role
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
    pr.role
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
$$;
