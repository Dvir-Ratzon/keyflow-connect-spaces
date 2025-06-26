
import React, { memo } from 'react';
import { Card } from '@/components/ui/card';
import { FileText, Clock, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface ServiceRequestStatsProps {
  total: number;
  pending: number;
  in_progress: number;
  completed: number;
}

const ServiceRequestStats = memo(({
  total,
  pending,
  in_progress,
  completed
}: ServiceRequestStatsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
      <Card className="p-6 bg-background border border-border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-2 font-medium">סה״כ בקשות</p>
            <p className="text-3xl font-bold text-foreground">{total}</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center shadow-md">
            <FileText className="w-7 h-7 text-blue-600" />
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-background border border-border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-2 font-medium">בקשות ממתינות</p>
            <p className="text-3xl font-bold text-foreground">{pending}</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-2xl flex items-center justify-center shadow-md">
            <Clock className="w-7 h-7 text-yellow-600" />
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-background border border-border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-2 font-medium">בטיפול</p>
            <p className="text-3xl font-bold text-foreground">{in_progress}</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl flex items-center justify-center shadow-md">
            <AlertTriangle className="w-7 h-7 text-blue-600" />
          </div>
        </div>
      </Card>

      <Card className="p-6 bg-background border border-border shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 rounded-2xl">
        <div className="flex items-center justify-between">
          <div className="text-right">
            <p className="text-sm text-muted-foreground mb-2 font-medium">בקשות שהושלמו</p>
            <p className="text-3xl font-bold text-foreground">{completed}</p>
          </div>
          <div className="w-14 h-14 bg-gradient-to-r from-green-50 to-green-100 rounded-2xl flex items-center justify-center shadow-md">
            <CheckCircle2 className="w-7 h-7 text-green-600" />
          </div>
        </div>
      </Card>
    </div>
  );
});

ServiceRequestStats.displayName = 'ServiceRequestStats';

export default ServiceRequestStats;
