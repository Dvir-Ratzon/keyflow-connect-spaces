
-- First, remove the foreign key constraint from service_requests
ALTER TABLE public.service_requests 
DROP CONSTRAINT service_requests_category_id_fkey;

-- Drop the category_id column from service_requests
ALTER TABLE public.service_requests 
DROP COLUMN category_id;

-- Add back the old category column as text
ALTER TABLE public.service_requests 
ADD COLUMN category TEXT NOT NULL DEFAULT 'other';

-- Drop the service_categories table
DROP TABLE public.service_categories CASCADE;
