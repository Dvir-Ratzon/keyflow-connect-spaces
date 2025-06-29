import React, { memo } from 'react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

interface ServiceRequestFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  sortOrder: 'newest' | 'oldest' | 'priority' | 'tenant';
  setSortOrder: (order: 'newest' | 'oldest' | 'priority' | 'tenant') => void;
}

const ServiceRequestFilters = memo(({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  sortOrder,
  setSortOrder
}: ServiceRequestFiltersProps) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="חיפוש בבקשות..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pr-10 text-right"
            dir="rtl"
          />
        </div>

        {/* Status Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter} dir="rtl">
          <SelectTrigger className="text-right" dir="rtl">
            <SelectValue placeholder="כל הסטטוסים" className="text-right" dir="rtl" />
          </SelectTrigger>
          <SelectContent className="text-right" dir="rtl">
            <SelectItem value="all" className="text-right" dir="rtl">כל הסטטוסים</SelectItem>
            <SelectItem value="pending" className="text-right" dir="rtl">ממתין</SelectItem>
            <SelectItem value="in_progress" className="text-right" dir="rtl">בטיפול</SelectItem>
            <SelectItem value="completed" className="text-right" dir="rtl">הושלם</SelectItem>
          </SelectContent>
        </Select>

        {/* Priority Filter - Updated with new order and removed urgent */}
        <Select value={priorityFilter} onValueChange={setPriorityFilter} dir="rtl">
          <SelectTrigger className="text-right" dir="rtl">
            <SelectValue placeholder="כל העדיפויות" className="text-right" dir="rtl" />
          </SelectTrigger>
          <SelectContent className="text-right" dir="rtl">
            <SelectItem value="all" className="text-right" dir="rtl">כל העדיפויות</SelectItem>
            <SelectItem value="low" className="text-right" dir="rtl">נמוך</SelectItem>
            <SelectItem value="medium" className="text-right" dir="rtl">בינוני</SelectItem>
            <SelectItem value="high" className="text-right" dir="rtl">גבוהה</SelectItem>
          </SelectContent>
        </Select>

        {/* Sort Order */}
        <Select value={sortOrder} onValueChange={(value: any) => setSortOrder(value)} dir="rtl">
          <SelectTrigger className="text-right" dir="rtl">
            <SelectValue placeholder="מיון" className="text-right" dir="rtl" />
          </SelectTrigger>
          <SelectContent className="text-right" dir="rtl">
            <SelectItem value="newest" className="text-right" dir="rtl">החדשים ביותר</SelectItem>
            <SelectItem value="oldest" className="text-right" dir="rtl">הישנים ביותר</SelectItem>
            <SelectItem value="priority" className="text-right" dir="rtl">לפי עדיפות</SelectItem>
            <SelectItem value="tenant" className="text-right" dir="rtl">לפי דייר</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
});

ServiceRequestFilters.displayName = 'ServiceRequestFilters';

export default ServiceRequestFilters;
