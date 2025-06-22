
-- וודא שהטבלה project_tenants קיימת עם המבנה הנכון
CREATE TABLE IF NOT EXISTS public.project_tenants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  unit_number TEXT,
  joined_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  UNIQUE (tenant_id, project_id)
);

-- הפעל RLS
ALTER TABLE public.project_tenants ENABLE ROW LEVEL SECURITY;

-- מחק מדיניויות קיימות
DROP POLICY IF EXISTS "contractors_view_project_tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "tenants_view_own_projects" ON public.project_tenants;
DROP POLICY IF EXISTS "contractors_insert_project_tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "tenants_insert_project_tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "system_insert_project_tenants" ON public.project_tenants;

-- מדיניות חדשה: דיירים רואים את הפרויקטים שלהם
CREATE POLICY "tenants_view_own_projects" 
ON public.project_tenants
FOR SELECT
TO authenticated
USING (tenant_id = auth.uid());

-- מדיניות חדשה: קבלנים רואים דיירים בפרויקטים שלהם
CREATE POLICY "contractors_view_project_tenants" 
ON public.project_tenants
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_tenants.project_id
    AND p.contractor_id = auth.uid()
  )
);

-- מדיניות חדשה: דיירים יכולים להצטרף לפרויקט עם קוד גישה תקף
CREATE POLICY "tenants_insert_project_tenants" 
ON public.project_tenants
FOR INSERT
TO authenticated
WITH CHECK (
  tenant_id = auth.uid() AND
  EXISTS (
    SELECT 1 FROM public.project_codes pc
    WHERE pc.project_id = project_tenants.project_id
    AND pc.is_active = true
    AND (pc.expires_at IS NULL OR pc.expires_at > now())
  )
);

-- מדיניות חדשה: קבלנים יכולים להוסיף דיירים לפרויקטים שלהם
CREATE POLICY "contractors_insert_project_tenants" 
ON public.project_tenants
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.projects p
    WHERE p.id = project_tenants.project_id
    AND p.contractor_id = auth.uid()
  )
);
