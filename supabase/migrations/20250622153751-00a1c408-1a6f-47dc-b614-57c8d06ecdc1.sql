
-- וידוא קיום טבלת project_tenants עם כל השדות הנדרשים
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT FROM information_schema.tables 
    WHERE table_schema = 'public' AND table_name = 'project_tenants'
  ) THEN
    CREATE TABLE public.project_tenants (
      id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
      tenant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
      project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
      unit_number TEXT,
      joined_at TIMESTAMPTZ DEFAULT now() NOT NULL,
      UNIQUE (tenant_id, project_id)
    );
  END IF;
END
$$;

-- וודא שיש מדיניות RLS נכונה
ALTER TABLE public.project_tenants ENABLE ROW LEVEL SECURITY;

-- מחק מדיניויות קיימות אם ישנן
DROP POLICY IF EXISTS "contractors_view_project_tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "tenants_view_own_projects" ON public.project_tenants;
DROP POLICY IF EXISTS "contractors_insert_project_tenants" ON public.project_tenants;
DROP POLICY IF EXISTS "tenants_insert_project_tenants" ON public.project_tenants;

-- הוסף מדיניויות מעודכנות
-- קבלנים יכולים לראות את הדיירים בפרויקטים שלהם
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

-- דיירים יכולים לראות את הפרויקטים המשויכים להם
CREATE POLICY "tenants_view_own_projects" 
ON public.project_tenants
FOR SELECT
TO authenticated
USING (tenant_id = auth.uid());

-- קבלנים יכולים להוסיף דיירים לפרויקטים שלהם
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

-- דיירים יכולים להצטרף לפרויקט עם קוד גישה תקף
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
