
-- Update the notifications table check constraint to include 'service_request_response'
ALTER TABLE public.notifications 
DROP CONSTRAINT IF EXISTS notifications_type_check;

ALTER TABLE public.notifications 
ADD CONSTRAINT notifications_type_check 
CHECK (type IN (
  'service_request_created', 
  'service_request_updated', 
  'service_request_response',
  'announcement_created', 
  'tenant_joined', 
  'project_updated'
));
