
import React, { memo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Filter, RotateCcw, Save } from 'lucide-react';
import { format } from 'date-fns';
import { he } from 'date-fns/locale';

interface AdvancedFiltersProps {
  isOpen: boolean;
  onClose: () => void;
  filters: {
    dateFrom?: Date;
    dateTo?: Date;
    priorities: string[];
    categories: string[];
    tenantName: string;
  };
  onFiltersChange: (filters: any) => void;
  onSaveView: (name: string) => void;
  onResetFilters: () => void;
}

const AdvancedFilters = memo(({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
  onSaveView,
  onResetFilters
}: AdvancedFiltersProps) => {
  const [viewName, setViewName] = useState('');

  if (!isOpen) return null;

  const handlePriorityChange = (priority: string, checked: boolean) => {
    const newPriorities = checked 
      ? [...filters.priorities, priority]
      : filters.priorities.filter(p => p !== priority);
    
    onFiltersChange({ ...filters, priorities: newPriorities });
  };

  const handleCategoryChange = (category: string, checked: boolean) => {
    const newCategories = checked 
      ? [...filters.categories, category]
      : filters.categories.filter(c => c !== category);
    
    onFiltersChange({ ...filters, categories: newCategories });
  };

  return (
    <Card className="mb-6" dir="rtl">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5" />
            פילטרים מתקדמים
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ✕
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Date Range */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>מתאריך</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-right">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {filters.dateFrom ? format(filters.dateFrom, 'PPP', { locale: he }) : 'בחר תאריך'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateFrom}
                  onSelect={(date) => onFiltersChange({ ...filters, dateFrom: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
          <div>
            <Label>עד תאריך</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start text-right">
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {filters.dateTo ? format(filters.dateTo, 'PPP', { locale: he }) : 'בחר תאריך'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={filters.dateTo}
                  onSelect={(date) => onFiltersChange({ ...filters, dateTo: date })}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
          </div>
        </div>

        {/* Tenant Name */}
        <div>
          <Label>שם דייר</Label>
          <Input
            placeholder="חפש לפי שם דייר..."
            value={filters.tenantName}
            onChange={(e) => onFiltersChange({ ...filters, tenantName: e.target.value })}
            className="text-right"
            dir="rtl"
          />
        </div>

        {/* Priorities */}
        <div>
          <Label className="text-base font-medium">עדיפויות</Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { value: 'urgent', label: 'דחוף' },
              { value: 'high', label: 'גבוה' },
              { value: 'medium', label: 'בינוני' },
              { value: 'low', label: 'נמוך' }
            ].map((priority) => (
              <div key={priority.value} className="flex items-center space-x-2">
                <Checkbox
                  id={priority.value}
                  checked={filters.priorities.includes(priority.value)}
                  onCheckedChange={(checked) => handlePriorityChange(priority.value, !!checked)}
                />
                <Label htmlFor={priority.value} className="text-sm font-normal">
                  {priority.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div>
          <Label className="text-base font-medium">קטגוריות</Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {[
              { value: 'electricity', label: 'חשמל' },
              { value: 'plumbing', label: 'אינסטלציה' },
              { value: 'hvac', label: 'מיזוג אוויר' },
              { value: 'gas', label: 'גז' },
              { value: 'dampness', label: 'רטיבות' },
              { value: 'windows', label: 'חלונות' },
              { value: 'doors', label: 'דלתות' },
              { value: 'cleaning', label: 'ניקיון' },
              { value: 'painting', label: 'צביעה' },
              { value: 'other', label: 'אחר' }
            ].map((category) => (
              <div key={category.value} className="flex items-center space-x-2">
                <Checkbox
                  id={category.value}
                  checked={filters.categories.includes(category.value)}
                  onCheckedChange={(checked) => handleCategoryChange(category.value, !!checked)}
                />
                <Label htmlFor={category.value} className="text-sm font-normal">
                  {category.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 pt-4 border-t">
          <div className="flex gap-2 flex-1">
            <Input
              placeholder="שם תצוגה..."
              value={viewName}
              onChange={(e) => setViewName(e.target.value)}
              className="text-right"
              dir="rtl"
            />
            <Button
              onClick={() => {
                if (viewName.trim()) {
                  onSaveView(viewName);
                  setViewName('');
                }
              }}
              disabled={!viewName.trim()}
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              שמור תצוגה
            </Button>
          </div>
          <Button
            variant="outline"
            onClick={onResetFilters}
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            איפוס
          </Button>
        </div>
      </CardContent>
    </Card>
  );
});

AdvancedFilters.displayName = 'AdvancedFilters';

export default AdvancedFilters;
