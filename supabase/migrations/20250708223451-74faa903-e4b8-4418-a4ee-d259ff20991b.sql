-- Create chats table
CREATE TABLE public.chats (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contractor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  project_id UUID NOT NULL REFERENCES public.projects(id) ON DELETE CASCADE,
  title TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  last_message_at TIMESTAMP WITH TIME ZONE
);

-- Create chat_messages table
CREATE TABLE public.chat_messages (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  is_ai_response BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  read_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS on both tables
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

-- RLS policies for chats table
CREATE POLICY "Tenants can view their own chats" 
ON public.chats 
FOR SELECT 
USING (tenant_id = auth.uid());

CREATE POLICY "Contractors can view chats for their projects" 
ON public.chats 
FOR SELECT 
USING (contractor_id = auth.uid());

CREATE POLICY "Tenants can create chats for their projects" 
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

CREATE POLICY "Users can update their own chats" 
ON public.chats 
FOR UPDATE 
USING (tenant_id = auth.uid() OR contractor_id = auth.uid());

-- RLS policies for chat_messages table
CREATE POLICY "Users can view messages in their chats" 
ON public.chat_messages 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 FROM chats c 
    WHERE c.id = chat_messages.chat_id 
    AND (c.tenant_id = auth.uid() OR c.contractor_id = auth.uid())
  )
);

CREATE POLICY "Users can create messages in their chats" 
ON public.chat_messages 
FOR INSERT 
WITH CHECK (
  user_id = auth.uid() 
  AND EXISTS (
    SELECT 1 FROM chats c 
    WHERE c.id = chat_messages.chat_id 
    AND (c.tenant_id = auth.uid() OR c.contractor_id = auth.uid())
  )
);

CREATE POLICY "Users can update their own messages" 
ON public.chat_messages 
FOR UPDATE 
USING (user_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX idx_chats_tenant_id ON public.chats(tenant_id);
CREATE INDEX idx_chats_contractor_id ON public.chats(contractor_id);
CREATE INDEX idx_chats_project_id ON public.chats(project_id);
CREATE INDEX idx_chat_messages_chat_id ON public.chat_messages(chat_id);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages(created_at);

-- Create trigger to update last_message_at in chats table
CREATE OR REPLACE FUNCTION update_chat_last_message()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE public.chats 
  SET 
    last_message_at = NEW.created_at,
    updated_at = now()
  WHERE id = NEW.chat_id;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER update_chat_last_message_trigger
  AFTER INSERT ON public.chat_messages
  FOR EACH ROW
  EXECUTE FUNCTION update_chat_last_message();