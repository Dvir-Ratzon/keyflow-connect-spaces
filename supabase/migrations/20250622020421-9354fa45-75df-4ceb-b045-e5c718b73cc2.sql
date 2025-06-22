
-- Create project_codes table
CREATE TABLE public.project_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  code TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ
);

-- Create index for faster lookups
CREATE INDEX idx_project_codes_code ON public.project_codes(code);
CREATE INDEX idx_project_codes_project_id ON public.project_codes(project_id);

-- Function to generate unique alphanumeric code
CREATE OR REPLACE FUNCTION public.generate_project_code()
RETURNS TEXT AS $$
DECLARE
  code_chars TEXT := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; -- Excluding confusing chars like 0, O, 1, I
  code_length INTEGER := 6;
  new_code TEXT;
  code_exists BOOLEAN;
BEGIN
  LOOP
    new_code := '';
    
    -- Generate random code
    FOR i IN 1..code_length LOOP
      new_code := new_code || substr(code_chars, floor(random() * length(code_chars) + 1)::int, 1);
    END LOOP;
    
    -- Check if code already exists
    SELECT EXISTS(SELECT 1 FROM public.project_codes WHERE code = new_code) INTO code_exists;
    
    -- Exit loop if code is unique
    EXIT WHEN NOT code_exists;
  END LOOP;
  
  RETURN new_code;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger function to auto-generate code when project is created
CREATE OR REPLACE FUNCTION public.auto_generate_project_code()
RETURNS TRIGGER AS $$
BEGIN
  -- Generate code for new projects
  INSERT INTO public.project_codes (project_id, code)
  VALUES (NEW.id, public.generate_project_code());
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger to auto-generate codes for new projects
DROP TRIGGER IF EXISTS trigger_auto_generate_project_code ON public.projects;
CREATE TRIGGER trigger_auto_generate_project_code
  AFTER INSERT ON public.projects
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_generate_project_code();

-- Generate codes for existing projects that don't have them
INSERT INTO public.project_codes (project_id, code)
SELECT p.id, public.generate_project_code()
FROM public.projects p
WHERE NOT EXISTS (
  SELECT 1 FROM public.project_codes pc WHERE pc.project_id = p.id
);

-- Enable RLS on project_codes table
ALTER TABLE public.project_codes ENABLE ROW LEVEL SECURITY;

-- RLS Policies for project_codes
-- Contractors can view codes for their own projects
CREATE POLICY "Contractors can view their project codes"
ON public.project_codes
FOR SELECT
USING (
  project_id IN (
    SELECT id FROM public.projects 
    WHERE contractor_id = auth.uid()
  )
);

-- Contractors can update their project codes (activate/deactivate, set expiry)
CREATE POLICY "Contractors can update their project codes"
ON public.project_codes
FOR UPDATE
USING (
  project_id IN (
    SELECT id FROM public.projects 
    WHERE contractor_id = auth.uid()
  )
);

-- System can insert new codes (via trigger)
CREATE POLICY "System can insert project codes"
ON public.project_codes
FOR INSERT
WITH CHECK (true);

-- Admins can view all codes
CREATE POLICY "Admins can view all project codes"
ON public.project_codes
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE id = auth.uid() AND role = 'admin'
  )
);

-- Update the validate_project_code function to use the new table
CREATE OR REPLACE FUNCTION public.validate_project_code(code TEXT)
RETURNS TABLE(project_id UUID, contractor_id UUID) AS $$
BEGIN
  RETURN QUERY
  SELECT p.id, p.contractor_id
  FROM public.projects p
  INNER JOIN public.project_codes pc ON p.id = pc.project_id
  WHERE pc.code = UPPER(code) 
    AND pc.is_active = TRUE 
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Invalid, inactive, or expired project code: %', code;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check if a project code is valid (for UI validation)
CREATE OR REPLACE FUNCTION public.is_project_code_valid(code TEXT)
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 
    FROM public.project_codes pc
    WHERE pc.code = UPPER(code) 
      AND pc.is_active = TRUE 
      AND (pc.expires_at IS NULL OR pc.expires_at > now())
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
