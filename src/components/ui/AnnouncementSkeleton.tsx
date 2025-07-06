
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { EnhancedSkeleton } from '@/components/ui/enhanced-skeleton';

export const AnnouncementSkeleton = () => {
  return (
    <Card className="bg-white shadow-sm border border-gray-100">
      <CardHeader>
        <div className="flex justify-between items-start">
          <div className="text-right flex-1">
            <EnhancedSkeleton height="24px" width="60%" className="mb-2" />
            <div className="flex items-center gap-2">
              <EnhancedSkeleton variant="circular" height="16px" width="16px" />
              <EnhancedSkeleton height="14px" width="120px" />
            </div>
          </div>
          <EnhancedSkeleton height="24px" width="60px" className="rounded-full" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="bg-gray-50 rounded-lg p-4 mb-4">
          <EnhancedSkeleton variant="text" lines={3} />
        </div>
        <div className="flex items-center gap-2">
          <EnhancedSkeleton variant="circular" height="16px" width="16px" />
          <EnhancedSkeleton height="14px" width="180px" />
        </div>
      </CardContent>
    </Card>
  );
};

export const AnnouncementListSkeleton = () => {
  return (
    <div className="space-y-4">
      {Array.from({ length: 3 }).map((_, index) => (
        <AnnouncementSkeleton key={index} />
      ))}
    </div>
  );
};
