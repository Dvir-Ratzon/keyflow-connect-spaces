
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings, RotateCcw } from 'lucide-react';
import { StatisticsFilters } from '@/types/statistics';

interface StatisticsTableSettingsProps {
  filters: StatisticsFilters;
  onFiltersChange: (filters: Partial<StatisticsFilters>) => void;
  onResetColumns: () => void;
}

const COLUMN_OPTIONS = [
  { key: 'metricName', label: 'סוג סטטיסטיקה' },
  { key: 'currentValue', label: 'ערך נוכחי' },
  { key: 'changePercentage', label: 'שינוי מהתקופה הקודמת' },
  { key: 'status', label: 'סטטוס' },
  { key: 'relatedProject', label: 'פרויקט קשור' },
  { key: 'lastUpdated', label: 'עודכן לאחרונה' }
];

const StatisticsTableSettings: React.FC<StatisticsTableSettingsProps> = ({
  filters,
  onFiltersChange,
  onResetColumns
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleColumnToggle = (columnKey: string, checked: boolean) => {
    const newVisibleColumns = checked
      ? [...filters.visibleColumns, columnKey]
      : filters.visibleColumns.filter(col => col !== columnKey);
    
    onFiltersChange({ visibleColumns: newVisibleColumns });
  };

  return (
    <div className="relative" dir="rtl">
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2"
      >
        <Settings className="h-4 w-4" />
        הגדרות עמודות
      </Button>

      {isOpen && (
        <Card className="absolute top-10 left-0 z-10 w-64 shadow-lg">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm flex items-center justify-between">
              עמודות גלויות
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  onResetColumns();
                  setIsOpen(false);
                }}
                className="h-6 w-6 p-0"
              >
                <RotateCcw className="h-3 w-3" />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {COLUMN_OPTIONS.map(option => (
              <div key={option.key} className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id={option.key}
                  checked={filters.visibleColumns.includes(option.key)}
                  onCheckedChange={(checked) => 
                    handleColumnToggle(option.key, checked as boolean)
                  }
                />
                <label
                  htmlFor={option.key}
                  className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                  {option.label}
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StatisticsTableSettings;
