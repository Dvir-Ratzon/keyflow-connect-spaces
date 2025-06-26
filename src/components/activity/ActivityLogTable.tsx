
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDateTime } from '@/lib/serviceRequestUtils';
import { getActionDisplayName, getEntityTypeDisplayName } from '@/hooks/useActivityLog';
import { User, Calendar, MapPin, Activity } from 'lucide-react';

interface ActivityLogEntry {
  id: string;
  user_id: string;
  project_id: string | null;
  action: string;
  entity_type: string | null;
  entity_id: string | null;
  details: any;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  profiles?: {
    full_name: string;
    email: string;
  };
  projects?: {
    name: string;
    address: string;
  };
}

interface ActivityLogTableProps {
  activities: ActivityLogEntry[];
  isLoading?: boolean;
}

const ActivityLogTable = ({ activities, isLoading }: ActivityLogTableProps) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">טוען יומן פעילות...</p>
        </CardContent>
      </Card>
    );
  }

  if (activities.length === 0) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <Activity className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">אין פעילות להצגה</h3>
          <p className="text-gray-500">לא נמצאו רשומות פעילות</p>
        </CardContent>
      </Card>
    );
  }

  const getActionBadgeColor = (action: string) => {
    if (action.includes('created')) return 'bg-green-100 text-green-800';
    if (action.includes('updated')) return 'bg-blue-100 text-blue-800';
    if (action.includes('deleted')) return 'bg-red-100 text-red-800';
    if (action.includes('login')) return 'bg-purple-100 text-purple-800';
    return 'bg-gray-100 text-gray-800';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-right flex items-center gap-2">
          <Activity className="h-5 w-5" />
          יומן פעילות
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">פעולה</TableHead>
                <TableHead className="text-right">משתמש</TableHead>
                <TableHead className="text-right">פרויקט</TableHead>
                <TableHead className="text-right">סוג ישות</TableHead>
                <TableHead className="text-right">תאריך</TableHead>
                <TableHead className="text-right">פרטים</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell>
                    <Badge className={getActionBadgeColor(activity.action)}>
                      {getActionDisplayName(activity.action)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-right">
                      <User className="h-4 w-4 text-gray-400" />
                      <div>
                        <div className="font-medium">
                          {activity.profiles?.full_name || 'משתמש לא ידוע'}
                        </div>
                        <div className="text-sm text-gray-500">
                          {activity.profiles?.email}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {activity.projects ? (
                      <div className="flex items-center gap-2 text-right">
                        <MapPin className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="font-medium">{activity.projects.name}</div>
                          <div className="text-sm text-gray-500">{activity.projects.address}</div>
                        </div>
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {activity.entity_type ? (
                      <Badge variant="outline">
                        {getEntityTypeDisplayName(activity.entity_type)}
                      </Badge>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2 text-right">
                      <Calendar className="h-4 w-4 text-gray-400" />
                      <span className="text-sm">
                        {formatDateTime(activity.created_at)}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {activity.details && Object.keys(activity.details).length > 0 ? (
                      <div className="text-sm text-gray-600">
                        {Object.entries(activity.details).map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium">{key}:</span> {String(value)}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400">-</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
};

export default ActivityLogTable;
