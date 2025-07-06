
-- Update all existing service requests with 'completed' status to have 'low' priority
UPDATE public.service_requests 
SET priority = 'low'
WHERE status = 'completed' AND priority != 'low';
