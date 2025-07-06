
import { useQuery, UseQueryOptions } from '@tanstack/react-query';

interface OptimizedQueryOptions<T> extends Omit<UseQueryOptions<T>, 'queryKey' | 'queryFn'> {
  queryKey: any[];
  queryFn: () => Promise<T>;
  optimistic?: boolean;
}

export const useOptimizedQuery = <T,>({
  queryKey,
  queryFn,
  optimistic = false,
  ...options
}: OptimizedQueryOptions<T>) => {
  return useQuery({
    queryKey,
    queryFn,
    staleTime: optimistic ? 15 * 60 * 1000 : 5 * 60 * 1000, // 15 minutes for optimistic, 5 for others
    gcTime: 30 * 60 * 1000, // 30 minutes cache (was cacheTime)
    refetchOnWindowFocus: false,
    refetchOnMount: 'always',
    retry: 2,
    ...options,
  });
};
