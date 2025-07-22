-- Create function to better sync email updates from auth.users to profiles
CREATE OR REPLACE FUNCTION public.sync_user_email_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  -- עדכון האימייל בטבלת profiles כאשר האימייל מתעדכן ב-auth.users
  UPDATE public.profiles 
  SET 
    email = NEW.email, 
    email_pending = NULL, -- Clear pending email when confirmed
    updated_at = now()
  WHERE id = NEW.id;
  
  RAISE LOG 'Email synced for user % from % to %', NEW.id, OLD.email, NEW.email;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error syncing email for user %: %', NEW.id, SQLERRM;
    RETURN NEW; -- לא לחסום את העדכון גם אם יש שגיאה
END;
$$;

-- Update the config for the edge function
ALTER TABLE public.profiles 
ADD CONSTRAINT email_pending_format CHECK (email_pending IS NULL OR email_pending ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$');