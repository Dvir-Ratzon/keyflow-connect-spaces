
-- Create notifications table
CREATE TABLE public.notifications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('service_request_created', 'service_request_updated', 'announcement_created', 'tenant_joined', 'project_updated')),
  related_id UUID, -- Can reference service_requests, announcements, projects, etc.
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create notification preferences table
CREATE TABLE public.notification_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE UNIQUE,
  email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  push_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  service_request_updates BOOLEAN NOT NULL DEFAULT TRUE,
  announcement_notifications BOOLEAN NOT NULL DEFAULT TRUE,
  project_updates BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies for notifications
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own notifications" 
  ON public.notifications 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "System can create notifications" 
  ON public.notifications 
  FOR INSERT 
  WITH CHECK (true);

CREATE POLICY "Users can update their own notifications" 
  ON public.notifications 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Add RLS policies for notification preferences
ALTER TABLE public.notification_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own preferences" 
  ON public.notification_preferences 
  FOR SELECT 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own preferences" 
  ON public.notification_preferences 
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own preferences" 
  ON public.notification_preferences 
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create function to create notifications for service request updates
CREATE OR REPLACE FUNCTION public.notify_service_request_update()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Notify the tenant when contractor updates status
  IF OLD.status IS DISTINCT FROM NEW.status THEN
    INSERT INTO public.notifications (user_id, title, message, type, related_id)
    VALUES (
      NEW.tenant_id,
      'עדכון סטטוס פנייה',
      CASE NEW.status
        WHEN 'pending' THEN 'הפנייה שלך ממתינה לטיפול'
        WHEN 'in_progress' THEN 'הפנייה שלך בטיפול'
        WHEN 'completed' THEN 'הפנייה שלך הושלמה'
        WHEN 'cancelled' THEN 'הפנייה שלך בוטלה'
        ELSE 'הפנייה שלך עודכנה'
      END,
      'service_request_updated',
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$function$;

-- Create function to create notifications for new announcements
CREATE OR REPLACE FUNCTION public.notify_new_announcement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
  tenant_record RECORD;
BEGIN
  -- Notify all tenants in the project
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

  RETURN NEW;
END;
$function$;

-- Create function to notify contractor of new service requests
CREATE OR REPLACE FUNCTION public.notify_new_service_request()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
BEGIN
  -- Notify the contractor
  INSERT INTO public.notifications (user_id, title, message, type, related_id)
  VALUES (
    NEW.contractor_id,
    'פנייה חדשה התקבלה',
    'פנייה חדשה בקטגוריה: ' || NEW.category,
    'service_request_created',
    NEW.id
  );

  RETURN NEW;
END;
$function$;

-- Create triggers
DROP TRIGGER IF EXISTS service_request_update_notification ON public.service_requests;
CREATE TRIGGER service_request_update_notification
  AFTER UPDATE ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_service_request_update();

DROP TRIGGER IF EXISTS announcement_notification ON public.announcements;
CREATE TRIGGER announcement_notification
  AFTER INSERT ON public.announcements
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_announcement();

DROP TRIGGER IF EXISTS service_request_notification ON public.service_requests;
CREATE TRIGGER service_request_notification
  AFTER INSERT ON public.service_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.notify_new_service_request();

-- Enable realtime for notifications
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
