
-- Add email_pending column to profiles table to track pending email confirmations
ALTER TABLE public.profiles 
ADD COLUMN email_pending text NULL;

-- Add comment to explain the column
COMMENT ON COLUMN public.profiles.email_pending IS 'Stores the new email address that is pending confirmation';
