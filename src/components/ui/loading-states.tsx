
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { Button } from "@/components/ui/button";
import { EnhancedSkeleton } from "@/components/ui/enhanced-skeleton";

interface LoadingButtonProps {
  loading: boolean;
  children: React.ReactNode;
  className?: string;
  variant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  size?: "default" | "sm" | "lg" | "icon";
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
}

export function LoadingButton({ 
  loading, 
  children, 
  className, 
  disabled,
  ...props 
}: LoadingButtonProps) {
  return (
    <Button 
      {...props}
      disabled={loading || disabled}
      className={cn("gap-2", className)}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </Button>
  );
}

interface FormLoadingProps {
  isLoading: boolean;
  message?: string;
  children: React.ReactNode;
}

export function FormLoading({ isLoading, message = "שולח...", children }: FormLoadingProps) {
  return (
    <div className="relative">
      {children}
      {isLoading && (
        <div className="absolute inset-0 bg-background/50 backdrop-blur-sm flex items-center justify-center rounded-md z-10">
          <div className="flex items-center gap-2 bg-background border rounded-lg px-4 py-2 shadow-lg">
            <Spinner size="sm" />
            <span className="text-sm font-medium">{message}</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, rowIndex) => (
        <div key={rowIndex} className="flex gap-4 p-3 border rounded-lg">
          {Array.from({ length: columns }).map((_, colIndex) => (
            <div key={colIndex} className="flex-1">
              <EnhancedSkeleton height="16px" />
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
