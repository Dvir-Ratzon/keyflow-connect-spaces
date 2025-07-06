
import { cn } from "@/lib/utils";

interface OptimizedSkeletonProps {
  className?: string;
  variant?: 'card' | 'text' | 'circle' | 'rectangle';
  lines?: number;
  height?: string;
}

export const OptimizedSkeleton = ({ 
  className, 
  variant = 'rectangle',
  lines = 1,
  height = 'h-4'
}: OptimizedSkeletonProps) => {
  if (variant === 'card') {
    return (
      <div className={cn("animate-pulse rounded-lg border bg-white p-6", className)}>
        <div className="space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="space-y-2">
            <div className="h-3 bg-gray-200 rounded"></div>
            <div className="h-3 bg-gray-200 rounded w-5/6"></div>
          </div>
          <div className="flex gap-2">
            <div className="h-6 bg-gray-200 rounded w-16"></div>
            <div className="h-6 bg-gray-200 rounded w-20"></div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'text') {
    return (
      <div className={cn("space-y-2", className)}>
        {Array.from({ length: lines }).map((_, i) => (
          <div 
            key={i}
            className={cn("animate-pulse bg-gray-200 rounded", height, 
              i === lines - 1 ? "w-3/4" : "w-full"
            )}
          />
        ))}
      </div>
    );
  }

  if (variant === 'circle') {
    return (
      <div className={cn("animate-pulse bg-gray-200 rounded-full w-10 h-10", className)} />
    );
  }

  return (
    <div className={cn("animate-pulse bg-gray-200 rounded", height, className)} />
  );
};
