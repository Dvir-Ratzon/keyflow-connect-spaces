
-- Update the system branding table with the new Keyflow logo
UPDATE public.system_branding 
SET logo_url = '/lovable-uploads/cc051d68-b013-410c-8f35-b2f513936a73.png',
    updated_at = now()
WHERE id = (SELECT id FROM public.system_branding LIMIT 1);
