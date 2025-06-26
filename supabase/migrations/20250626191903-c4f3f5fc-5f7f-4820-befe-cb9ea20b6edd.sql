
-- Add White Label fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS company_logo_url TEXT,
ADD COLUMN IF NOT EXISTS company_website TEXT,
ADD COLUMN IF NOT EXISTS company_description TEXT,
ADD COLUMN IF NOT EXISTS company_phone TEXT,
ADD COLUMN IF NOT EXISTS company_address TEXT;

-- Update handle_new_user function to handle new company fields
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
  
  -- Insert profile with company fields for contractors
  INSERT INTO public.profiles (
    id, 
    email, 
    full_name, 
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
    user_role::public.user_role,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_name' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_website' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_description' ELSE NULL END,
    CASE WHEN user_role = 'contractor' THEN NEW.raw_user_meta_data ->> 'company_phone' ELSE NULL END,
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

-- RLS Policies for company information
-- Policy for contractors to update their own company information
CREATE POLICY "Contractors can update their own company information"
  ON public.profiles
  FOR UPDATE
  USING (
    auth.uid() = profiles.id AND profiles.role = 'contractor'
  )
  WITH CHECK (
    auth.uid() = profiles.id AND profiles.role = 'contractor'
  );

-- Policy for tenants to view company information of their contractor
CREATE POLICY "Tenants can view their contractor's company information"
  ON public.profiles
  FOR SELECT
  USING (
    profiles.role = 'contractor' AND EXISTS (
      SELECT 1 FROM public.project_tenants pt
      JOIN public.projects p ON pt.project_id = p.id
      WHERE pt.tenant_id = auth.uid() AND p.contractor_id = profiles.id
    )
  );

-- Policy for admins to view all company information
CREATE POLICY "Admins can view all company information"
  ON public.profiles
  FOR SELECT
  USING (public.is_user_admin());

-- Create company-logos storage bucket
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'company-logos',
  'company-logos',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for company-logos bucket
CREATE POLICY "Contractors can upload their company logos"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'contractor'
    )
  );

CREATE POLICY "Anyone can view company logos"
  ON storage.objects
  FOR SELECT
  TO public
  USING (bucket_id = 'company-logos');

CREATE POLICY "Contractors can update their company logos"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'contractor'
    )
  );

CREATE POLICY "Contractors can delete their company logos"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'company-logos' AND
    auth.uid()::text = (storage.foldername(name))[1] AND
    EXISTS (
      SELECT 1 FROM public.profiles
      WHERE id = auth.uid() AND role = 'contractor'
    )
  );
