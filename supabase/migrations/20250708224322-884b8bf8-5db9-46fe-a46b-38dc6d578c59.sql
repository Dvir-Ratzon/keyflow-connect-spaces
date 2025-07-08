
-- Modify chats table to support multiple chats per tenant
-- Remove the single chat limitation and add title requirements
ALTER TABLE public.chats 
DROP CONSTRAINT IF EXISTS unique_tenant_project_chat;

-- Add a title constraint to ensure all chats have meaningful titles
UPDATE public.chats 
SET title = 'צ''אט ברירת מחדל' 
WHERE title IS NULL;

ALTER TABLE public.chats 
ALTER COLUMN title SET NOT NULL;

-- Add an index for better performance when fetching tenant chats
CREATE INDEX IF NOT EXISTS idx_chats_tenant_created_at ON public.chats(tenant_id, created_at DESC);

-- Update RLS policies to support multiple chats
DROP POLICY IF EXISTS "Tenants can create chats for their projects" ON public.chats;

CREATE POLICY "Tenants can create multiple chats for their projects" 
ON public.chats 
FOR INSERT 
WITH CHECK (
  tenant_id = auth.uid() 
  AND EXISTS (
    SELECT 1 FROM project_tenants pt 
    WHERE pt.tenant_id = auth.uid() 
    AND pt.project_id = chats.project_id
  )
);

-- Add policy for deleting chats
CREATE POLICY "Tenants can delete their own chats" 
ON public.chats 
FOR DELETE 
USING (tenant_id = auth.uid());

-- Enable realtime for chat tables
ALTER TABLE public.chats REPLICA IDENTITY FULL;
ALTER TABLE public.chat_messages REPLICA IDENTITY FULL;

-- Add chats and chat_messages to realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.chats;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
