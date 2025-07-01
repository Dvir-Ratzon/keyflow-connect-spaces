
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useSystemMaintenance } from '@/hooks/useSystemMaintenance';
import { Archive, Trash2, Database, AlertTriangle } from 'lucide-react';

const MaintenancePanel: React.FC = () => {
  const { 
    archiveOldActivity, 
    cleanupExpiredAnnouncements, 
    cleanupOldCsvImports 
  } = useSystemMaintenance();

  return (
    <Card className="shadow-sm" dir="rtl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Database className="h-5 w-5 text-blue-600" />
          תחזוקת מערכת
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-4 w-4 text-yellow-600" />
            <h4 className="font-medium text-yellow-800">הערה חשובה</h4>
          </div>
          <p className="text-sm text-yellow-700">
            פעולות תחזוקה אלו מיועדות למנהלי מערכת בלבד ועלולות להשפיע על ביצועי המערכת.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">ארכיון פעילות</h4>
            <p className="text-sm text-gray-600">
              העברת רשומות פעילות ישנות (מעל 6 חודשים) לארכיון
            </p>
            <Button
              onClick={() => archiveOldActivity.mutate()}
              disabled={archiveOldActivity.isPending}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <Archive className="h-4 w-4 ml-2" />
              {archiveOldActivity.isPending ? 'מעביר לארכיון...' : 'העבר לארכיון'}
            </Button>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">ניקוי הודעות</h4>
            <p className="text-sm text-gray-600">
              מחיקת הודעות שפג תוקפן
            </p>
            <Button
              onClick={() => cleanupExpiredAnnouncements.mutate()}
              disabled={cleanupExpiredAnnouncements.isPending}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <Trash2 className="h-4 w-4 ml-2" />
              {cleanupExpiredAnnouncements.isPending ? 'מנקה...' : 'נקה הודעות'}
            </Button>
          </div>

          <div className="space-y-2">
            <h4 className="font-medium text-gray-900">ניקוי CSV</h4>
            <p className="text-sm text-gray-600">
              מחיקת קובצי CSV זמניים ישנים (מעל 30 יום)
            </p>
            <Button
              onClick={() => cleanupOldCsvImports.mutate()}
              disabled={cleanupOldCsvImports.isPending}
              variant="outline"
              size="sm"
              className="w-full"
            >
              <Database className="h-4 w-4 ml-2" />
              {cleanupOldCsvImports.isPending ? 'מנקה...' : 'נקה CSV'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default MaintenancePanel;
