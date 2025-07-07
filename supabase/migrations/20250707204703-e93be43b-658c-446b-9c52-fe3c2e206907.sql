
-- הוספת RLS policy שמאפשר לקבלנים לקרוא מידע בסיסי של דיירים שקשורים לפרויקטים שלהם
CREATE POLICY "Contractors can view basic info of their project tenants" 
ON public.profiles 
FOR SELECT 
USING (
  role = 'tenant' AND 
  EXISTS (
    SELECT 1 
    FROM project_tenants pt
    JOIN projects p ON pt.project_id = p.id
    WHERE pt.tenant_id = profiles.id 
    AND p.contractor_id = auth.uid()
  )
);
