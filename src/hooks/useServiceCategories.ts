
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type ServiceCategory = Database['public']['Tables']['service_categories']['Row'];
type ServiceCategoryInsert = Database['public']['Tables']['service_categories']['Insert'];
type ServiceCategoryUpdate = Database['public']['Tables']['service_categories']['Update'];

export const useServiceCategories = () => {
  return useQuery({
    queryKey: ['service-categories'],
    queryFn: async (): Promise<ServiceCategory[]> => {
      console.log('Fetching service categories');

      try {
        const { data, error } = await supabase
          .from('service_categories')
          .select('*')
          .eq('is_active', true)
          .order('sort_order', { ascending: true });

        if (error) {
          console.error('Error fetching service categories:', error);
          throw error;
        }

        console.log('Successfully fetched service categories:', data?.length || 0);
        return data || [];
      } catch (error) {
        console.error('Service categories fetch error:', error);
        throw error;
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
};

export const useCreateServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (category: ServiceCategoryInsert) => {
      console.log('Creating service category:', category);

      try {
        const { data, error } = await supabase
          .from('service_categories')
          .insert(category)
          .select()
          .single();

        if (error) {
          console.error('Error creating service category:', error);
          throw error;
        }

        console.log('Successfully created service category:', data);
        return data;
      } catch (error) {
        console.error('Service category creation error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-categories'] });
      toast.success('קטגוריה נוצרה בהצלחה');
    },
    onError: (error) => {
      console.error('Error creating service category:', error);
      toast.error('שגיאה ביצירת הקטגוריה - אנא נסה שוב');
    },
  });
};

export const useUpdateServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string, updates: ServiceCategoryUpdate }) => {
      console.log('Updating service category:', id, updates);

      try {
        const { data, error } = await supabase
          .from('service_categories')
          .update(updates)
          .eq('id', id)
          .select()
          .single();

        if (error) {
          console.error('Error updating service category:', error);
          throw error;
        }

        console.log('Successfully updated service category:', data);
        return data;
      } catch (error) {
        console.error('Service category update error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-categories'] });
      toast.success('קטגוריה עודכנה בהצלחה');
    },
    onError: (error) => {
      console.error('Error updating service category:', error);
      toast.error('שגיאה בעדכון הקטגוריה - אנא נסה שוב');
    },
  });
};

export const useDeleteServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      console.log('Deactivating service category:', id);

      try {
        const { error } = await supabase
          .from('service_categories')
          .update({ is_active: false })
          .eq('id', id);

        if (error) {
          console.error('Error deactivating service category:', error);
          throw error;
        }

        console.log('Successfully deactivated service category:', id);
      } catch (error) {
        console.error('Service category deactivation error:', error);
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['service-categories'] });
      toast.success('קטגוריה הוסרה בהצלחה');
    },
    onError: (error) => {
      console.error('Error deactivating service category:', error);
      toast.error('שגיאה בהסרת הקטגוריה - אנא נסה שוב');
    },
  });
};

// Helper function to get category by ID
export const useCategoryById = (categoryId: string | null) => {
  const { data: categories } = useServiceCategories();
  
  if (!categoryId || !categories) return null;
  
  return categories.find(category => category.id === categoryId) || null;
};
