
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export type TaskStatus = 'To Do' | 'In Progress' | 'Done';

export interface ContractorTask {
  id: string;
  contractor_id: string;
  title: string;
  description?: string;
  due_date?: string;
  status: TaskStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskData {
  title: string;
  description?: string;
  due_date?: string;
  status?: TaskStatus;
}

export interface UpdateTaskData {
  title?: string;
  description?: string;
  due_date?: string;
  status?: TaskStatus;
}

export const useContractorTasks = (contractorId?: string) => {
  const queryClient = useQueryClient();

  // Fetch tasks
  const { data: tasks = [], isLoading, error } = useQuery({
    queryKey: ['contractor-tasks', contractorId],
    queryFn: async () => {
      if (!contractorId) return [];

      const { data, error } = await supabase
        .from('contractor_tasks')
        .select('*')
        .eq('contractor_id', contractorId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as ContractorTask[];
    },
    enabled: !!contractorId,
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: async (taskData: CreateTaskData) => {
      if (!contractorId) throw new Error('No contractor ID');

      const { data, error } = await supabase
        .from('contractor_tasks')
        .insert({
          contractor_id: contractorId,
          ...taskData,
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-tasks', contractorId] });
      toast.success('המשימה נוצרה בהצלחה');
    },
    onError: () => {
      toast.error('שגיאה ביצירת המשימה');
    },
  });

  // Update task mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ taskId, updates }: { taskId: string; updates: UpdateTaskData }) => {
      const { data, error } = await supabase
        .from('contractor_tasks')
        .update(updates)
        .eq('id', taskId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-tasks', contractorId] });
      toast.success('המשימה עודכנה בהצלחה');
    },
    onError: () => {
      toast.error('שגיאה בעדכון המשימה');
    },
  });

  // Delete task mutation
  const deleteTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      const { error } = await supabase
        .from('contractor_tasks')
        .delete()
        .eq('id', taskId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contractor-tasks', contractorId] });
      toast.success('המשימה נמחקה בהצלחה');
    },
    onError: () => {
      toast.error('שגיאה במחיקת המשימה');
    },
  });

  return {
    tasks,
    isLoading,
    error,
    createTask: createTaskMutation.mutate,
    updateTask: updateTaskMutation.mutate,
    deleteTask: deleteTaskMutation.mutate,
    isCreating: createTaskMutation.isPending,
    isUpdating: updateTaskMutation.isPending,
    isDeleting: deleteTaskMutation.isPending,
  };
};
