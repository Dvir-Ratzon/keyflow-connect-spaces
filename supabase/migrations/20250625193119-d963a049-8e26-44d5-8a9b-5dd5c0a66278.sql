
-- תיקון RLS policies לבקשות שירות
-- מאפשר לקבלנים לראות בקשות שירות של הפרויקטים שלהם
DROP POLICY IF EXISTS "Contractors can view service requests for their projects" ON public.service_requests;

CREATE POLICY "Contractors can view service requests for their projects"
ON public.service_requests
FOR SELECT
TO authenticated
USING (contractor_id = auth.uid());

-- מאפשר לקבלנים למחוק בקשות שירות של הפרויקטים שלהם
DROP POLICY IF EXISTS "Contractors can delete service requests for their projects" ON public.service_requests;

CREATE POLICY "Contractors can delete service requests for their projects"
ON public.service_requests
FOR DELETE
TO authenticated
USING (contractor_id = auth.uid());

-- מאפשר לקבלנים לעדכן בקשות שירות של הפרויקטים שלהם
DROP POLICY IF EXISTS "Contractors can update service requests for their projects" ON public.service_requests;

CREATE POLICY "Contractors can update service requests for their projects"
ON public.service_requests
FOR UPDATE
TO authenticated
USING (contractor_id = auth.uid());
