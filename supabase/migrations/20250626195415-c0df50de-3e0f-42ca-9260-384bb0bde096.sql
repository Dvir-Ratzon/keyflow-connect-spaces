
-- Create service_request_responses table
CREATE TABLE public.service_request_responses (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  service_request_id UUID NOT NULL REFERENCES public.service_requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_internal BOOLEAN NOT NULL DEFAULT FALSE,
  is_tenant_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add indexes for better performance
CREATE INDEX idx_service_request_responses_service_request_id ON public.service_request_responses(service_request_id);
CREATE INDEX idx_service_request_responses_user_id ON public.service_request_responses(user_id);
CREATE INDEX idx_service_request_responses_created_at ON public.service_request_responses(created_at);

-- Update service_requests table
ALTER TABLE public.service_requests 
ADD COLUMN last_response_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN response_count INTEGER DEFAULT 0;

-- Enable RLS on service_request_responses
ALTER TABLE public.service_request_responses ENABLE ROW LEVEL SECURITY;

-- RLS Policies for service_request_responses

-- Tenants can view responses to their own requests (where is_tenant_visible = TRUE)
CREATE POLICY "Tenants can view visible responses to their requests"
ON public.service_request_responses
FOR SELECT
USING (
  is_tenant_visible = TRUE AND
  EXISTS (
    SELECT 1 FROM public.service_requests sr
    WHERE sr.id = service_request_id AND sr.tenant_id = auth.uid()
  )
);

-- Contractors can view all responses to requests in their projects
CREATE POLICY "Contractors can view responses to their project requests"
ON public.service_request_responses
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.service_requests sr
    WHERE sr.id = service_request_id AND sr.contractor_id = auth.uid()
  )
);

-- Admins can view all responses
CREATE POLICY "Admins can view all responses"
ON public.service_request_responses
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = auth.uid() AND p.role = 'admin'
  )
);

-- Users can insert responses for requests they have access to
CREATE POLICY "Users can insert responses to accessible requests"
ON public.service_request_responses
FOR INSERT
WITH CHECK (
  user_id = auth.uid() AND
  (
    -- Tenant can respond to their own requests
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_id AND sr.tenant_id = auth.uid()
    )
    OR
    -- Contractor can respond to their project requests
    EXISTS (
      SELECT 1 FROM public.service_requests sr
      WHERE sr.id = service_request_id AND sr.contractor_id = auth.uid()
    )
    OR
    -- Admin can respond to any request
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid() AND p.role = 'admin'
    )
  )
);

-- Function to update response count and last response date
CREATE OR REPLACE FUNCTION public.update_service_request_response_stats()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Update response count and last response date
  UPDATE public.service_requests
  SET 
    response_count = (
      SELECT COUNT(*) 
      FROM public.service_request_responses 
      WHERE service_request_id = NEW.service_request_id
    ),
    last_response_at = NEW.created_at
  WHERE id = NEW.service_request_id;
  
  RETURN NEW;
END;
$$;

-- Create trigger for response stats update
CREATE TRIGGER update_service_request_stats_trigger
  AFTER INSERT ON public.service_request_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.update_service_request_response_stats();

-- Function to notify about new responses
CREATE OR REPLACE FUNCTION public.notify_new_response()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  request_record RECORD;
  user_record RECORD;
BEGIN
  -- Get service request details
  SELECT * INTO request_record
  FROM public.service_requests
  WHERE id = NEW.service_request_id;
  
  -- Get user who created the response
  SELECT * INTO user_record
  FROM public.profiles
  WHERE id = NEW.user_id;
  
  -- Notify tenant if response is visible to them and not from tenant
  IF NEW.is_tenant_visible = TRUE AND NEW.user_id != request_record.tenant_id THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      request_record.tenant_id,
      'תגובה חדשה לפנייה',
      'התקבלה תגובה חדשה לפנייה: ' || request_record.title,
      'service_request_response',
      NEW.service_request_id
    );
  END IF;
  
  -- Notify contractor if response is from tenant
  IF NEW.user_id = request_record.tenant_id THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      request_record.contractor_id,
      'תגובה חדשה מדייר',
      'דייר הגיב לפנייה: ' || request_record.title,
      'service_request_response',
      NEW.service_request_id
    );
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for response notifications
CREATE TRIGGER notify_response_trigger
  AFTER INSERT ON public.service_request_responses
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_response();
