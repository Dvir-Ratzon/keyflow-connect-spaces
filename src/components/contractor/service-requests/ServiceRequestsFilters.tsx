
import React, { memo } from 'react';
import { Search, Filter, Tag, ArrowDownNarrowWide } from 'lucide-react';

interface ServiceRequestsFiltersProps {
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

const ServiceRequestsFilters = memo(({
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
}: ServiceRequestsFiltersProps) => {
  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
        <input 
          type="text" 
          placeholder="חפש בקשה לפי נושא، דייר או דירה..." 
          className="w-full h-11 pr-10 text-right border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl"
          dir="rtl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <select 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-3 pl-10 appearance-none bg-white"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        dir="rtl"
      >
        <option value="all">כל הסטטוסים</option>
        <option value="pending">ממתין</option>
        <option value="in_progress">בטיפול</option>
        <option value="completed">הושלם</option>
        <option value="cancelled">בוטל</option>
      </select>
      
      <select 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-3 pl-10 appearance-none bg-white"
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
        dir="rtl"
      >
        <option value="all">כל העדיפויות</option>
        <option value="urgent">דחוף</option>
        <option value="high">גבוהה</option>
        <option value="medium">בינוני</option>
        <option value="low">נמוך</option>
      </select>
      
      <button 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2"
        onClick={() => setSortOrder(sortOrder === 'newest' ? 'oldest' : 'newest')}
      >
        <ArrowDownNarrowWide className="w-4 h-4" />
        {sortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
      </button>
    </div>
  );
});

ServiceRequestsFilters.displayName = 'ServiceRequestsFilters';

export default ServiceRequestsFilters;
