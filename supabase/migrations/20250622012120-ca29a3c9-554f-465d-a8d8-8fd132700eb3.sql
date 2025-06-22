
-- Create announcements table for contractor-to-tenant communication
CREATE TABLE public.announcements (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable RLS on announcements
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- RLS Policies for announcements
CREATE POLICY "Contractors can view their own announcements"
  ON public.announcements FOR SELECT
  USING (contractor_id = auth.uid());

CREATE POLICY "Tenants can view announcements for their projects"
  ON public.announcements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.project_tenants pt
      WHERE pt.project_id = announcements.project_id AND pt.tenant_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all announcements"
  ON public.announcements FOR SELECT
  USING (public.is_admin(auth.uid()));

CREATE POLICY "Contractors can create announcements for their projects"
  ON public.announcements FOR INSERT
  WITH CHECK (
    contractor_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM public.projects p
      WHERE p.id = project_id AND p.contractor_id = auth.uid()
    )
  );

CREATE POLICY "Contractors can update their own announcements"
  ON public.announcements FOR UPDATE
  USING (contractor_id = auth.uid());

CREATE POLICY "Contractors can delete their own announcements"
  ON public.announcements FOR DELETE
  USING (contractor_id = auth.uid());

-- Add image_url column to service_requests for image uploads
ALTER TABLE public.service_requests ADD COLUMN image_url TEXT;

-- Create trigger for announcements updated_at
CREATE TRIGGER update_announcements_updated_at
  BEFORE UPDATE ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create storage bucket for service request images
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'service-request-images',
  'service-request-images',
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp']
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
