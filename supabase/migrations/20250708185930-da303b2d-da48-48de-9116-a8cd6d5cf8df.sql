
-- הוספת עמודה חדשה עבור favicon URL בטבלת profiles
ALTER TABLE public.profiles 
ADD COLUMN favicon_url TEXT;

-- הוספת comment להסבר
COMMENT ON COLUMN public.profiles.favicon_url IS 'URL for contractor favicon to be displayed in browser tab';
