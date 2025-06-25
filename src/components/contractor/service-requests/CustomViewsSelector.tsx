
import React, { memo, useState } from 'react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Eye, Trash2, Star } from 'lucide-react';

interface CustomView {
  id: string;
  name: string;
  filters: any;
  isDefault?: boolean;
}

interface CustomViewsSelectorProps {
  views: CustomView[];
  currentView?: string;
  onSelectView: (viewId: string) => void;
  onDeleteView: (viewId: string) => void;
  onSetDefault: (viewId: string) => void;
}

const CustomViewsSelector = memo(({
  views,
  currentView,
  onSelectView,
  onDeleteView,
  onSetDefault
}: CustomViewsSelectorProps) => {
  return (
    <div className="flex items-center gap-2">
      <Select value={currentView} onValueChange={onSelectView} dir="rtl">
        <SelectTrigger className="w-48">
          <Eye className="w-4 h-4 ml-2" />
          <SelectValue placeholder="תצוגות שמורות" />
        </SelectTrigger>
        <SelectContent dir="rtl">
          <SelectItem value="default">תצוגה ברירת מחדל</SelectItem>
          {views.map((view) => (
            <SelectItem key={view.id} value={view.id} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {view.isDefault && <Star className="w-3 h-3 text-yellow-500" />}
                {view.name}
              </div>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {currentView && currentView !== 'default' && (
        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onSetDefault(currentView)}
            className="p-1 h-8 w-8"
            title="הגדר כברירת מחדל"
          >
            <Star className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onDeleteView(currentView)}
            className="p-1 h-8 w-8 text-red-600 hover:text-red-700"
            title="מחק תצוגה"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )}
    </div>
  );
});

CustomViewsSelector.displayName = 'CustomViewsSelector';

export default CustomViewsSelector;
