
-- Enable RLS on announcements table
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Contractors can view their own announcements
CREATE POLICY "Contractors can view their own announcements"
ON public.announcements FOR SELECT
USING (contractor_id = auth.uid());

-- Tenants can view announcements for their projects
CREATE POLICY "Tenants can view announcements for their projects"
ON public.announcements FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.project_tenants pt
    WHERE pt.project_id = announcements.project_id AND pt.tenant_id = auth.uid()
  )
);

-- Contractors can create announcements for their projects
CREATE POLICY "Contractors can create announcements for their projects"
ON public.announcements FOR INSERT
WITH CHECK (
  contractor_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_id AND p.contractor_id = auth.uid()
  )
);

-- Contractors can update their own announcements
CREATE POLICY "Contractors can update their own announcements"
ON public.announcements FOR UPDATE
USING (contractor_id = auth.uid());

-- Contractors can delete their own announcements
CREATE POLICY "Contractors can delete their own announcements"
ON public.announcements FOR DELETE
USING (contractor_id = auth.uid());
