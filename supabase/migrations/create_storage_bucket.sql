
-- Create storage bucket for service request images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'service-request-images',
  'service-request-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
);

-- Storage policies for service request images
CREATE POLICY "Users can upload service request images"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'service-request-images' AND
  auth.uid() IS NOT NULL
);

CREATE POLICY "Users can view service request images"
ON storage.objects FOR SELECT
USING (bucket_id = 'service-request-images');

CREATE POLICY "Users can update their own service request images"
ON storage.objects FOR UPDATE
USING (
  bucket_id = 'service-request-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own service request images"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'service-request-images' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
