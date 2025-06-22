
-- Add company_name field to profiles table for contractors
ALTER TABLE public.profiles 
ADD COLUMN company_name TEXT;

-- Add a comment to describe the field
COMMENT ON COLUMN public.profiles.company_name IS 'Company name for contractor users';
