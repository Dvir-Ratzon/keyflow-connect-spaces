
-- Create RPC function to update tenant apartment numbers with proper security
CREATE OR REPLACE FUNCTION public.update_tenant_apartment_number(
  tenant_id UUID,
  new_apartment_number TEXT
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Check if the current user is a contractor who has access to this tenant
  IF NOT EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE pt.tenant_id = update_tenant_apartment_number.tenant_id 
    AND p.contractor_id = auth.uid()
  ) THEN
    RAISE EXCEPTION 'Unauthorized: You can only update apartment numbers for your own tenants';
  END IF;

  -- Update the apartment number
  UPDATE public.profiles 
  SET apartment_number = new_apartment_number
  WHERE id = update_tenant_apartment_number.tenant_id;
  
  -- Check if the update was successful
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Tenant not found or update failed';
  END IF;
END;
$$;
