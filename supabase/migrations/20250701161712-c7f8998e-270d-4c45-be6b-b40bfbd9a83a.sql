
-- ✅ שלב 1: יצירת טבלאות חדשות חסרות

-- טבלת activity_log עבור מעקב פעילות מערכתית
CREATE TABLE IF NOT EXISTS public.activity_log (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- טבלת message_templates לתבניות הודעות
CREATE TABLE IF NOT EXISTS public.message_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  contractor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  category TEXT DEFAULT 'general',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- טבלת tenant_feedback למשוב מדיירים
CREATE TABLE IF NOT EXISTS public.tenant_feedback (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  contractor_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE,
  service_request_id UUID REFERENCES public.service_requests(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  feedback_text TEXT,
  feedback_type TEXT DEFAULT 'service_request',
  is_anonymous BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ✅ שלב 2: שיפור טבלאות קיימות (רק אם העמודות לא קיימות)

-- שיפור טבלת announcements
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='announcements' AND column_name='priority') THEN
    ALTER TABLE public.announcements ADD COLUMN priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='announcements' AND column_name='expires_at') THEN
    ALTER TABLE public.announcements ADD COLUMN expires_at TIMESTAMPTZ;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='announcements' AND column_name='attachment_url') THEN
    ALTER TABLE public.announcements ADD COLUMN attachment_url TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='announcements' AND column_name='read_count') THEN
    ALTER TABLE public.announcements ADD COLUMN read_count INTEGER DEFAULT 0;
  END IF;
END $$;

-- שיפור טבלת notifications
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='priority') THEN
    ALTER TABLE public.notifications ADD COLUMN priority TEXT DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent'));
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='read_at') THEN
    ALTER TABLE public.notifications ADD COLUMN read_at TIMESTAMPTZ;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='notifications' AND column_name='action_url') THEN
    ALTER TABLE public.notifications ADD COLUMN action_url TEXT;
  END IF;
END $$;

-- שיפור טבלת service_requests
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='service_requests' AND column_name='urgency_level') THEN
    ALTER TABLE public.service_requests ADD COLUMN urgency_level INTEGER DEFAULT 1 CHECK (urgency_level >= 1 AND urgency_level <= 5);
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='service_requests' AND column_name='scheduled_date') THEN
    ALTER TABLE public.service_requests ADD COLUMN scheduled_date TIMESTAMPTZ;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='service_requests' AND column_name='completion_notes') THEN
    ALTER TABLE public.service_requests ADD COLUMN completion_notes TEXT;
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='service_requests' AND column_name='satisfaction_rating') THEN
    ALTER TABLE public.service_requests ADD COLUMN satisfaction_rating INTEGER CHECK (satisfaction_rating >= 1 AND satisfaction_rating <= 5);
  END IF;
END $$;

-- ✅ שלב 3: יצירת אינדקסים
CREATE INDEX IF NOT EXISTS idx_announcements_project_contractor ON public.announcements(project_id, contractor_id);
CREATE INDEX IF NOT EXISTS idx_announcements_created_at ON public.announcements(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_user_read ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_service_requests_project_status ON public.service_requests(project_id, status);
CREATE INDEX IF NOT EXISTS idx_service_requests_tenant_created ON public.service_requests(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_log_user_created ON public.activity_log(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_project_tenants_project ON public.project_tenants(project_id);
CREATE INDEX IF NOT EXISTS idx_project_tenants_tenant ON public.project_tenants(tenant_id);
CREATE INDEX IF NOT EXISTS idx_service_request_responses_service_request ON public.service_request_responses(service_request_id);
CREATE INDEX IF NOT EXISTS idx_tenant_documents_project_tenant ON public.tenant_documents(project_id, tenant_id);
CREATE INDEX IF NOT EXISTS idx_contractor_activities_contractor_created ON public.contractor_activities(contractor_id, created_at DESC);
