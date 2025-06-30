
-- Add missing company fields to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS company_email TEXT,
ADD COLUMN IF NOT EXISTS company_logo_url TEXT,
ADD COLUMN IF NOT EXISTS company_website TEXT,
ADD COLUMN IF NOT EXISTS company_description TEXT,
ADD COLUMN IF NOT EXISTS company_phone TEXT,
ADD COLUMN IF NOT EXISTS company_address TEXT;

-- Add comments to describe the fields
COMMENT ON COLUMN public.profiles.company_email IS 'Company email for contractor users';
COMMENT ON COLUMN public.profiles.company_logo_url IS 'Company logo URL for contractor users';
COMMENT ON COLUMN public.profiles.company_website IS 'Company website for contractor users';
COMMENT ON COLUMN public.profiles.company_description IS 'Company description for contractor users';
COMMENT ON COLUMN public.profiles.company_phone IS 'Company phone for contractor users';
COMMENT ON COLUMN public.profiles.company_address IS 'Company address for contractor users';
