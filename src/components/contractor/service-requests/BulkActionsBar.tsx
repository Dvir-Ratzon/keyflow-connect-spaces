
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { X, Check, Clock, Ban, FileDown, Trash2 } from 'lucide-react';

interface BulkActionsBarProps {
  selectedIds: string[];
  onClearSelection: () => void;
  onBulkStatusUpdate: (status: string) => void;
  onBulkDelete: () => void;
  onBulkExport: () => void;
}

const BulkActionsBar = memo(({
  selectedIds,
  onClearSelection,
  onBulkStatusUpdate,
  onBulkDelete,
  onBulkExport
}: BulkActionsBarProps) => {
  if (selectedIds.length === 0) return null;

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4 flex items-center justify-between" dir="rtl">
      <div className="flex items-center gap-4">
        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
          {selectedIds.length} נבחרו
        </Badge>
        
        <Select onValueChange={onBulkStatusUpdate}>
          <SelectTrigger className="w-48 bg-white">
            <SelectValue placeholder="עדכן סטטוס" />
          </SelectTrigger>
          <SelectContent dir="rtl">
            <SelectItem value="pending">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                ממתין
              </div>
            </SelectItem>
            <SelectItem value="in_progress">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4" />
                בטיפול
              </div>
            </SelectItem>
            <SelectItem value="completed">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4" />
                הושלם
              </div>
            </SelectItem>
            <SelectItem value="cancelled">
              <div className="flex items-center gap-2">
                <Ban className="w-4 h-4" />
                בוטל
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          size="sm"
          onClick={onBulkExport}
          className="flex items-center gap-2"
        >
          <FileDown className="w-4 h-4" />
          ייצוא
        </Button>

        <Button
          variant="outline"
          size="sm"
          onClick={onBulkDelete}
          className="flex items-center gap-2 text-red-600 hover:text-red-700"
        >
          <Trash2 className="w-4 h-4" />
          מחק
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={onClearSelection}
        className="flex items-center gap-2"
      >
        <X className="w-4 h-4" />
        בטל בחירה
      </Button>
    </div>
  );
});

BulkActionsBar.displayName = 'BulkActionsBar';

export default BulkActionsBar;
