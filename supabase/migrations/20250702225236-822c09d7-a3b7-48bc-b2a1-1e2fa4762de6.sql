
-- Check if apartment_number column exists in profiles table and add it if needed
-- First, let's add the apartment_number column to the profiles table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_schema = 'public' 
        AND table_name = 'profiles' 
        AND column_name = 'apartment_number'
    ) THEN
        ALTER TABLE public.profiles ADD COLUMN apartment_number TEXT;
    END IF;
END $$;

-- Update RLS policies to allow contractors to update tenant apartment numbers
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
