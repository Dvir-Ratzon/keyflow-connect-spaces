
-- Create enum for task status
CREATE TYPE task_status AS ENUM ('To Do', 'In Progress', 'Done');

-- Create contractor_tasks table
CREATE TABLE public.contractor_tasks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  contractor_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  due_date DATE,
  status task_status NOT NULL DEFAULT 'To Do',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add RLS policies
ALTER TABLE public.contractor_tasks ENABLE ROW LEVEL SECURITY;

-- Policy to allow contractors to view only their own tasks
CREATE POLICY "Contractors can view their own tasks" 
  ON public.contractor_tasks 
  FOR SELECT 
  USING (contractor_id = auth.uid());

-- Policy to allow contractors to insert their own tasks
CREATE POLICY "Contractors can create their own tasks" 
  ON public.contractor_tasks 
  FOR INSERT 
  WITH CHECK (contractor_id = auth.uid());

-- Policy to allow contractors to update their own tasks
CREATE POLICY "Contractors can update their own tasks" 
  ON public.contractor_tasks 
  FOR UPDATE 
  USING (contractor_id = auth.uid());

-- Policy to allow contractors to delete their own tasks
CREATE POLICY "Contractors can delete their own tasks" 
  ON public.contractor_tasks 
  FOR DELETE 
  USING (contractor_id = auth.uid());

-- Add updated_at trigger
CREATE TRIGGER update_contractor_tasks_updated_at
  BEFORE UPDATE ON public.contractor_tasks
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();
