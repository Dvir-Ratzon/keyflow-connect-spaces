
-- Create storage bucket for company logos
INSERT INTO storage.buckets (id, name, public) 
VALUES ('company-logos', 'company-logos', true)
ON CONFLICT (id) DO NOTHING;

-- Create policy for company logos bucket - allow authenticated users to upload/manage their own logos
CREATE POLICY "Contractors can upload their own logos" ON storage.objects
FOR ALL USING (
  bucket_id = 'company-logos' 
  AND auth.uid()::text = (storage.foldername(name))[1]
);

-- Allow public read access to company logos
CREATE POLICY "Public read access for company logos" ON storage.objects
FOR SELECT USING (bucket_id = 'company-logos');
