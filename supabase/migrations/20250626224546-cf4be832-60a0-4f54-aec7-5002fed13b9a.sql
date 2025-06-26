
-- Drop existing triggers if they exist
DROP TRIGGER IF EXISTS service_request_activity_trigger ON public.service_requests;
DROP TRIGGER IF EXISTS document_upload_activity_trigger ON public.tenant_documents;
DROP TRIGGER IF EXISTS announcement_activity_trigger ON public.announcements;

-- Drop existing functions if they exist
DROP FUNCTION IF EXISTS public.create_service_request_activity();
DROP FUNCTION IF EXISTS public.create_document_upload_activity();
DROP FUNCTION IF EXISTS public.create_announcement_activity();

-- Create the get_current_user_role function (if it doesn't exist)
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS TEXT AS $$
BEGIN
  RETURN (
    SELECT role::TEXT 
    FROM public.profiles 
    WHERE id = auth.uid()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER STABLE;

-- Create contractor_activities table (only if it doesn't exist)
CREATE TABLE IF NOT EXISTS public.contractor_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  contractor_id UUID NOT NULL,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('service_request', 'document_upload', 'announcement')),
  title TEXT NOT NULL,
  description TEXT,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  related_entity_id UUID,
  related_entity_type TEXT CHECK (related_entity_type IN ('service_request', 'document', 'announcement')),
  is_viewed BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (contractor_id) REFERENCES public.profiles(id) ON DELETE CASCADE
);

-- Create indexes (only if they don't exist)
CREATE INDEX IF NOT EXISTS idx_contractor_activities_contractor_id ON public.contractor_activities(contractor_id);
CREATE INDEX IF NOT EXISTS idx_contractor_activities_created_at ON public.contractor_activities(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contractor_activities_type ON public.contractor_activities(activity_type);

-- Enable RLS
ALTER TABLE public.contractor_activities ENABLE ROW LEVEL SECURITY;

-- Drop existing policies and recreate them
DROP POLICY IF EXISTS "contractors_view_own_activities" ON public.contractor_activities;
DROP POLICY IF EXISTS "contractors_update_own_activities" ON public.contractor_activities;

-- Policy: Contractors can only see their own activities
CREATE POLICY "contractors_view_own_activities" ON public.contractor_activities
  FOR SELECT USING (
    contractor_id = auth.uid() AND 
    public.get_current_user_role() = 'contractor'
  );

-- Policy: Contractors can update viewed status
CREATE POLICY "contractors_update_own_activities" ON public.contractor_activities
  FOR UPDATE USING (
    contractor_id = auth.uid() AND 
    public.get_current_user_role() = 'contractor'
  );

-- Function to create service request activity
CREATE OR REPLACE FUNCTION public.create_service_request_activity()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    NEW.contractor_id,
    NEW.project_id,
    'service_request',
    CASE 
      WHEN TG_OP = 'INSERT' THEN 'בקשת שירות חדשה'
      WHEN TG_OP = 'UPDATE' AND OLD.status IS DISTINCT FROM NEW.status THEN 'עדכון בבקשת שירות'
      ELSE 'עדכון בבקשת שירות'
    END,
    NEW.title,
    jsonb_build_object(
      'status', NEW.status,
      'priority', NEW.priority,
      'category_id', NEW.category_id
    ),
    NEW.id,
    'service_request'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create document upload activity
CREATE OR REPLACE FUNCTION public.create_document_upload_activity()
RETURNS TRIGGER AS $$
DECLARE
  project_contractor_id UUID;
BEGIN
  -- Get contractor_id from the project
  SELECT contractor_id INTO project_contractor_id
  FROM public.projects 
  WHERE id = NEW.project_id;

  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    project_contractor_id,
    NEW.project_id,
    'document_upload',
    'מסמך חדש הועלה',
    NEW.title,
    jsonb_build_object(
      'file_size', NEW.file_size,
      'file_type', NEW.file_type
    ),
    NEW.id,
    'document'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to create announcement activity
CREATE OR REPLACE FUNCTION public.create_announcement_activity()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.contractor_activities (
    contractor_id,
    project_id,
    activity_type,
    title,
    description,
    metadata,
    related_entity_id,
    related_entity_type
  ) VALUES (
    NEW.contractor_id,
    NEW.project_id,
    'announcement',
    'הודעה חדשה נשלחה',
    NEW.title,
    jsonb_build_object(
      'content', NEW.content
    ),
    NEW.id,
    'announcement'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create triggers
CREATE TRIGGER service_request_activity_trigger
  AFTER INSERT OR UPDATE ON public.service_requests
  FOR EACH ROW EXECUTE FUNCTION public.create_service_request_activity();

CREATE TRIGGER document_upload_activity_trigger
  AFTER INSERT ON public.tenant_documents
  FOR EACH ROW EXECUTE FUNCTION public.create_document_upload_activity();

CREATE TRIGGER announcement_activity_trigger
  AFTER INSERT ON public.announcements
  FOR EACH ROW EXECUTE FUNCTION public.create_announcement_activity();
