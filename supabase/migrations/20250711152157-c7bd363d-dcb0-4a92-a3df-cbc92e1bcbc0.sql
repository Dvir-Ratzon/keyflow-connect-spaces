
-- Create a table for global system branding (logo and favicon for login/signup pages)
CREATE TABLE public.system_branding (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  logo_url text,
  favicon_url text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on the table
ALTER TABLE public.system_branding ENABLE ROW LEVEL SECURITY;

-- Allow everyone to read system branding (for login/signup pages)
CREATE POLICY "Anyone can view system branding" 
  ON public.system_branding 
  FOR SELECT 
  USING (true);

-- Only admins can modify system branding
CREATE POLICY "Only admins can modify system branding" 
  ON public.system_branding 
  FOR ALL 
  USING (is_user_admin())
  WITH CHECK (is_user_admin());

-- Insert a default record (empty initially, to be updated later)
INSERT INTO public.system_branding (logo_url, favicon_url) 
VALUES (null, null);

-- Add trigger to update the updated_at column
CREATE TRIGGER update_system_branding_updated_at
  BEFORE UPDATE ON public.system_branding
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
