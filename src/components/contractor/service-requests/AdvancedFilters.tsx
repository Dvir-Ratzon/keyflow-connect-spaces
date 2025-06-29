import React, { memo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, Filter, X, RotateCcw } from 'lucide-react';

interface AdvancedFiltersProps {
  dateFrom?: Date;
  dateTo?: Date;
  onDateFromChange: (date?: Date) => void;
  onDateToChange: (date?: Date) => void;
  priorities: string[];
  onPrioritiesChange: (priorities: string[]) => void;
  categories: string[];
  onCategoriesChange: (categories: string[]) => void;
  tenantName: string;
  onTenantNameChange: (name: string) => void;
  onClearAll: () => void;
  isVisible: boolean;
}

const AdvancedFilters = memo(({
  dateFrom,
  dateTo,
  onDateFromChange,
  onDateToChange,
  priorities,
  onPrioritiesChange,
  categories,
  onCategoriesChange,
  tenantName,
  onTenantNameChange,
  onClearAll,
  isVisible
}: AdvancedFiltersProps) => {
  if (!isVisible) return null;

  const handlePriorityToggle = (priority: string) => {
    if (priorities.includes(priority)) {
      onPrioritiesChange(priorities.filter(p => p !== priority));
    } else {
      onPrioritiesChange([...priorities, priority]);
    }
  };

  const handleCategoryToggle = (category: string) => {
    if (categories.includes(category)) {
      onCategoriesChange(categories.filter(c => c !== category));
    } else {
      onCategoriesChange([...categories, category]);
    }
  };

  const formatDateForInput = (date?: Date) => {
    if (!date) return '';
    return date.toISOString().split('T')[0];
  };

  const parseInputDate = (dateString: string) => {
    if (!dateString) return undefined;
    return new Date(dateString);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6 mb-4 space-y-4" dir="rtl">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
          <Filter className="w-5 h-5" />
          סינון מתקדם
        </h3>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          className="flex items-center gap-2 text-gray-500 hover:text-red-600"
        >
          <RotateCcw className="w-4 h-4" />
          נקה הכל
        </Button>
      </div>

      {/* Date Range */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">תאריך התחלה</label>
          <div className="relative">
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="date"
              value={formatDateForInput(dateFrom)}
              onChange={(e) => onDateFromChange(parseInputDate(e.target.value))}
              className="pr-10 text-right"
              dir="rtl"
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">תאריך סיום</label>
          <div className="relative">
            <Calendar className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="date"
              value={formatDateForInput(dateTo)}
              onChange={(e) => onDateToChange(parseInputDate(e.target.value))}
              className="pr-10 text-right"
              dir="rtl"
            />
          </div>
        </div>
      </div>

      {/* Tenant Name */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">שם דייר</label>
        <Input
          placeholder="חפש לפי שם דייר..."
          value={tenantName}
          onChange={(e) => onTenantNameChange(e.target.value)}
          className="text-right"
          dir="rtl"
        />
      </div>

      {/* Priorities */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">עדיפויות</label>
        <div className="flex flex-wrap gap-2">
          {[
            { value: 'urgent', label: 'דחוף', color: 'bg-red-100 text-red-800' },
            { value: 'high', label: 'גבוה', color: 'bg-orange-100 text-orange-800' },
            { value: 'medium', label: 'בינוני', color: 'bg-yellow-100 text-yellow-800' },
            { value: 'low', label: 'נמוך', color: 'bg-gray-100 text-gray-800' }
          ].map((priority) => (
            <Badge
              key={priority.value}
              variant={priorities.includes(priority.value) ? "default" : "outline"}
              className={`cursor-pointer hover:opacity-80 ${
                priorities.includes(priority.value) ? priority.color : ''
              }`}
              onClick={() => handlePriorityToggle(priority.value)}
            >
              {priority.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Categories */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">קטגוריות</label>
        <div className="flex flex-wrap gap-2">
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
            <Badge
              key={category.value}
              variant={categories.includes(category.value) ? "default" : "outline"}
              className="cursor-pointer hover:opacity-80"
              onClick={() => handleCategoryToggle(category.value)}
            >
              {category.label}
            </Badge>
          ))}
        </div>
      </div>

      {/* Active Filters Summary */}
      {(priorities.length > 0 || categories.length > 0 || tenantName || dateFrom || dateTo) && (
        <div className="pt-4 border-t border-gray-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-gray-600">פילטרים פעילים:</span>
            
            {priorities.map((priority) => (
              <Badge key={priority} variant="secondary" className="flex items-center gap-1">
                {priority === 'urgent' ? 'דחוף' : priority === 'high' ? 'גבוה' : priority === 'medium' ? 'בינוני' : 'נמוך'}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-red-600"
                  onClick={() => handlePriorityToggle(priority)}
                />
              </Badge>
            ))}
            
            {categories.map((category) => (
              <Badge key={category} variant="secondary" className="flex items-center gap-1">
                {category === 'electricity' ? 'חשמל' : 
                 category === 'plumbing' ? 'אינסטלציה' :
                 category === 'hvac' ? 'מיזוג אוויר' :
                 category === 'gas' ? 'גז' :
                 category === 'dampness' ? 'רטיבות' :
                 category === 'windows' ? 'חלונות' :
                 category === 'doors' ? 'דלתות' :
                 category === 'cleaning' ? 'ניקיון' :
                 category === 'painting' ? 'צביעה' : 'אחר'}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-red-600"
                  onClick={() => handleCategoryToggle(category)}
                />
              </Badge>
            ))}
            
            {tenantName && (
              <Badge variant="secondary" className="flex items-center gap-1">
                דייר: {tenantName}
                <X
                  className="w-3 h-3 cursor-pointer hover:text-red-600"
                  onClick={() => onTenantNameChange('')}
                />
              </Badge>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

AdvancedFilters.displayName = 'AdvancedFilters';

export default AdvancedFilters;
