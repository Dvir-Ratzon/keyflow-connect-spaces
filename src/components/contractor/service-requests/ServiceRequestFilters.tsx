
import React from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Search, Filter, Tag, ListFilter, ArrowDownNarrowWide, ArrowUpNarrowWide } from 'lucide-react';
import { getCategoryName } from '@/lib/statusUtils';

interface ServiceRequestFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
  sortOrder: 'newest' | 'oldest';
  setSortOrder: (order: 'newest' | 'oldest') => void;
}

const ServiceRequestFilters = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  categoryFilter,
  setCategoryFilter,
  sortOrder,
  setSortOrder
}: ServiceRequestFiltersProps) => {
  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'ממתין';
      case 'in_progress': return 'בטיפול';
      case 'completed': return 'הושלם';
      case 'cancelled': return 'בוטל';
      default: return status;
    }
  };

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'דחוף';
      case 'high': return 'גבוה';
      case 'medium': return 'בינוני';
      case 'low': return 'נמוך';
      default: return priority;
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <Input
          placeholder="חפש בקשה לפי נושא או תיאור..."
          className="w-full h-11 pr-10 text-right border-border focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          dir="rtl"
        />
      </div>
      <Select value={statusFilter} onValueChange={setStatusFilter}>
        <SelectTrigger className="w-full md:w-48 h-11 border border-border text-foreground hover:bg-background hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm">
          <ListFilter className="w-4 h-4 ml-2 text-blue-600" />
          <SelectValue className="font-medium text-right">
            {statusFilter === 'all' ? 'כל הסטטוסים' : getStatusText(statusFilter)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="text-right" dir="rtl">
          <SelectItem value="all" className="text-right">כל הסטטוסים</SelectItem>
          <SelectItem value="pending" className="text-right">ממתין</SelectItem>
          <SelectItem value="in_progress" className="text-right">בטיפול</SelectItem>
          <SelectItem value="completed" className="text-right">הושלם</SelectItem>
          <SelectItem value="cancelled" className="text-right">בוטל</SelectItem>
        </SelectContent>
      </Select>
      <Select value={priorityFilter} onValueChange={setPriorityFilter}>
        <SelectTrigger className="w-full md:w-48 h-11 border border-border text-foreground hover:bg-background hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm">
          <Tag className="w-4 h-4 ml-2 text-blue-600" />
          <SelectValue className="font-medium text-right">
            {priorityFilter === 'all' ? 'כל העדיפויות' : getPriorityText(priorityFilter)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="text-right" dir="rtl">
          <SelectItem value="all" className="text-right">כל העדיפויות</SelectItem>
          <SelectItem value="urgent" className="text-right">דחוף</SelectItem>
          <SelectItem value="high" className="text-right">גבוה</SelectItem>
          <SelectItem value="medium" className="text-right">בינוני</SelectItem>
          <SelectItem value="low" className="text-right">נמוך</SelectItem>
        </SelectContent>
      </Select>
      <Select value={categoryFilter} onValueChange={setCategoryFilter}>
        <SelectTrigger className="w-full md:w-48 h-11 border border-border text-foreground hover:bg-background hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm">
          <Filter className="w-4 h-4 ml-2 text-blue-600" />
          <SelectValue className="font-medium text-right">
            {categoryFilter === 'all' ? 'כל הקטגוריות' : getCategoryName(categoryFilter)}
          </SelectValue>
        </SelectTrigger>
        <SelectContent className="text-right" dir="rtl">
          <SelectItem value="all" className="text-right">כל הקטגוריות</SelectItem>
          <SelectItem value="electricity" className="text-right">חשמל</SelectItem>
          <SelectItem value="plumbing" className="text-right">אינסטלציה</SelectItem>
          <SelectItem value="hvac" className="text-right">מיזוג אוויר</SelectItem>
          <SelectItem value="gas" className="text-right">גז</SelectItem>
          <SelectItem value="dampness" className="text-right">רטיבות</SelectItem>
          <SelectItem value="windows" className="text-right">חלונות</SelectItem>
          <SelectItem value="doors" className="text-right">דלתות</SelectItem>
          <SelectItem value="cleaning" className="text-right">ניקיון</SelectItem>
          <SelectItem value="painting" className="text-right">צביעה</SelectItem>
          <SelectItem value="other" className="text-right">אחר</SelectItem>
        </SelectContent>
      </Select>
      <Button
        variant="outline"
        className="w-full md:w-48 h-11 border border-border text-foreground hover:bg-background hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2"
        onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
      >
        {sortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
        {sortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
      </Button>
    </div>
  );
};

export default ServiceRequestFilters;
