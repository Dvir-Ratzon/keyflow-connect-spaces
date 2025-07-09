-- Create table for chat message files
CREATE TABLE public.chat_message_files (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  message_id UUID NOT NULL REFERENCES public.chat_messages(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  file_url TEXT NOT NULL,
  file_type TEXT,
  file_size INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chat_message_files ENABLE ROW LEVEL SECURITY;

-- RLS policies for chat_message_files
-- Users can view files for messages in their chats
CREATE POLICY "Users can view files for their chat messages"
  ON public.chat_message_files
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.chats c
      WHERE c.id = chat_message_files.chat_id
      AND (c.tenant_id = auth.uid() OR c.contractor_id = auth.uid())
    )
  );

-- Users can insert files for messages in their chats
CREATE POLICY "Users can insert files for their chat messages"
  ON public.chat_message_files
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.chats c
      WHERE c.id = chat_message_files.chat_id
      AND (c.tenant_id = auth.uid() OR c.contractor_id = auth.uid())
    )
  );

-- Create chat-files storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('chat-files', 'chat-files', true);

-- Create storage policies for chat-files bucket
CREATE POLICY "Users can view chat files"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'chat-files');

CREATE POLICY "Users can upload chat files"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'chat-files');

CREATE POLICY "Users can update their own chat files"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'chat-files');

CREATE POLICY "Users can delete their own chat files"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'chat-files');