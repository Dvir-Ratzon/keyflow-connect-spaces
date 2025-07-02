
-- Add apartment_number column to the profiles table
ALTER TABLE public.profiles ADD COLUMN apartment_number TEXT;

-- Update the RLS policy to allow contractors to update tenant apartment numbers
CREATE OR REPLACE POLICY "Contractors can update tenant apartment numbers"
ON public.profiles
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE pt.tenant_id = profiles.id 
    AND p.contractor_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE pt.tenant_id = profiles.id 
    AND p.contractor_id = auth.uid()
  )
);
