
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface EnhancedSkeletonProps {
  className?: string;
  variant?: "text" | "circular" | "rectangular" | "card";
  lines?: number;
  height?: string;
  width?: string;
}

export function EnhancedSkeleton({ 
  className, 
  variant = "rectangular", 
  lines = 1, 
  height, 
  width 
}: EnhancedSkeletonProps) {
  const getVariantClasses = () => {
    switch (variant) {
      case "text":
        return "h-4 w-full";
      case "circular":
        return "h-12 w-12 rounded-full";
      case "rectangular":
        return "h-4 w-full";
      case "card":
        return "h-32 w-full rounded-lg";
      default:
        return "h-4 w-full";
    }
  };

  const style = {
    ...(height && { height }),
    ...(width && { width }),
  };

  if (variant === "text" && lines > 1) {
    return (
      <div className="space-y-2">
        {Array.from({ length: lines }).map((_, index) => (
          <Skeleton
            key={index}
            className={cn(
              getVariantClasses(),
              index === lines - 1 && "w-3/4", // Last line shorter
              className
            )}
            style={style}
          />
        ))}
      </div>
    );
  }

  return (
    <Skeleton 
      className={cn(getVariantClasses(), className)} 
      style={style}
    />
  );
}

// Pre-built skeleton layouts
export function CardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("p-6 space-y-4", className)}>
      <EnhancedSkeleton variant="text" height="20px" />
      <EnhancedSkeleton variant="text" lines={3} />
      <div className="flex gap-2 mt-4">
        <EnhancedSkeleton height="32px" width="80px" />
        <EnhancedSkeleton height="32px" width="80px" />
      </div>
    </div>
  );
}

export function TableRowSkeleton({ columns = 4 }: { columns?: number }) {
  return (
    <tr>
      {Array.from({ length: columns }).map((_, index) => (
        <td key={index} className="p-4">
          <EnhancedSkeleton variant="text" />
        </td>
      ))}
    </tr>
  );
}

export function ProjectCardSkeleton() {
  return (
    <div className="border rounded-lg p-6 space-y-4">
      <div className="flex justify-between items-start">
        <EnhancedSkeleton height="24px" width="200px" />
        <EnhancedSkeleton height="20px" width="60px" />
      </div>
      <EnhancedSkeleton variant="text" lines={2} />
      <div className="space-y-2">
        <EnhancedSkeleton height="16px" width="150px" />
        <div className="bg-muted p-3 rounded">
          <EnhancedSkeleton height="16px" width="100px" />
        </div>
      </div>
      <div className="flex gap-2">
        <EnhancedSkeleton height="32px" width="100px" />
        <EnhancedSkeleton height="32px" width="40px" />
      </div>
    </div>
  );
}
