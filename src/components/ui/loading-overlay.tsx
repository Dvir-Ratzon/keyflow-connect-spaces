
import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

interface LoadingOverlayProps {
  isLoading: boolean;
  children: React.ReactNode;
  message?: string;
  className?: string;
}

export function LoadingOverlay({ 
  isLoading, 
  children, 
  message = "טוען...", 
  className 
}: LoadingOverlayProps) {
  return (
    <div className={cn("relative", className)}>
      {children}
      {isLoading && (
        <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-50 rounded-md">
          <div className="flex flex-col items-center gap-3 bg-background border rounded-lg px-6 py-4 shadow-lg">
            <Spinner size="lg" />
            <p className="text-sm text-muted-foreground font-medium text-center">
              {message}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
