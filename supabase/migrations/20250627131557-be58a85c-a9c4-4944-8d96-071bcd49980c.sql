
-- Add target_tenant_id column to announcements table to support targeted messaging
ALTER TABLE public.announcements 
ADD COLUMN target_tenant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE;

-- Update the existing RLS policy for tenants to handle targeted announcements
DROP POLICY IF EXISTS "Tenants can view announcements for their projects" ON public.announcements;

CREATE POLICY "Tenants can view announcements for their projects"
  ON public.announcements FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.project_tenants pt
      WHERE pt.project_id = announcements.project_id AND pt.tenant_id = auth.uid()
    )
    AND (
      target_tenant_id IS NULL OR target_tenant_id = auth.uid()
    )
  );

-- Update the trigger function to handle targeted announcements
CREATE OR REPLACE FUNCTION public.notify_new_announcement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  tenant_record RECORD;
BEGIN
  -- If target_tenant_id is specified, notify only that tenant
  IF NEW.target_tenant_id IS NOT NULL THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      NEW.target_tenant_id,
      'הודעה חדשה מהקבלן',
      NEW.title,
      'announcement_created',
      NEW.id
    );
  ELSE
    -- Notify all tenants in the project (existing behavior)
    FOR tenant_record IN
      SELECT pt.tenant_id
      FROM public.project_tenants pt
      WHERE pt.project_id = NEW.project_id
    LOOP
      INSERT INTO public.notifications (user_id, title, message, type, related_id)
      VALUES (
        tenant_record.tenant_id,
        'הודעה חדשה מהקבלן',
        NEW.title,
        'announcement_created',
        NEW.id
      );
    END LOOP;
  END IF;

  RETURN NEW;
END;
$function$;
