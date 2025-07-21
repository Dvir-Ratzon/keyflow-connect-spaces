
-- יצירת פונקציה לסנכרון עדכון אימייל מ-auth.users ל-profiles
CREATE OR REPLACE FUNCTION public.sync_user_email_update()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = ''
AS $$
BEGIN
  -- עדכון האימייל בטבלת profiles כאשר האימייל מתעדכן ב-auth.users
  UPDATE public.profiles 
  SET email = NEW.email, updated_at = now()
  WHERE id = NEW.id;
  
  RAISE LOG 'Email synced for user % from % to %', NEW.id, OLD.email, NEW.email;
  
  RETURN NEW;
EXCEPTION
  WHEN OTHERS THEN
    RAISE LOG 'Error syncing email for user %: %', NEW.id, SQLERRM;
    RETURN NEW; -- לא לחסום את העדכון גם אם יש שגיאה
END;
$$;

-- יצירת trigger שמופעל כאשר האימייל מתעדכן ב-auth.users
CREATE TRIGGER on_auth_user_email_updated
  AFTER UPDATE OF email ON auth.users
  FOR EACH ROW
  WHEN (OLD.email IS DISTINCT FROM NEW.email)
  EXECUTE FUNCTION public.sync_user_email_update();
