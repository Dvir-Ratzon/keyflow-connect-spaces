
import { OptimizedSkeleton } from './optimized-skeleton';

export const ServiceRequestsSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <OptimizedSkeleton key={i} variant="card" className="h-24" />
      ))}
    </div>
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <OptimizedSkeleton key={i} variant="card" className="h-32" />
      ))}
    </div>
  </div>
);

export const DashboardSkeleton = () => (
  <div className="space-y-6">
    <OptimizedSkeleton variant="text" lines={2} className="mb-6" />
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {Array.from({ length: 4 }).map((_, i) => (
        <OptimizedSkeleton key={i} variant="card" className="h-20" />
      ))}
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <OptimizedSkeleton variant="card" className="h-64" />
      <OptimizedSkeleton variant="card" className="h-64" />
    </div>
  </div>
);

export const AnnouncementsSkeleton = () => (
  <div className="space-y-4">
    {Array.from({ length: 5 }).map((_, i) => (
      <OptimizedSkeleton key={i} variant="card" className="h-24" />
    ))}
  </div>
);

export const PageSkeleton = ({ children }: { children?: React.ReactNode }) => (
  <div className="min-h-screen bg-gray-50 p-4">
    <div className="max-w-7xl mx-auto">
      {children || <DashboardSkeleton />}
    </div>
  </div>
);
