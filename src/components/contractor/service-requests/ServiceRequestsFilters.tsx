
import React, { memo } from 'react';

interface ServiceRequestsFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  sortOrder: 'newest' | 'oldest' | 'priority' | 'tenant';
  setSortOrder: (order: 'newest' | 'oldest' | 'priority' | 'tenant') => void;
}

const ServiceRequestsFilters = memo(({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter,
  priorityFilter,
  setPriorityFilter,
  sortOrder,
  setSortOrder
}: ServiceRequestsFiltersProps) => {
  const getSortLabel = () => {
    switch (sortOrder) {
      case 'newest': return 'החדשים ביותר';
      case 'oldest': return 'הישנים ביותר';
      case 'priority': return 'לפי עדיפות';
      case 'tenant': return 'לפי שם דייר';
      default: return 'החדשים ביותר';
    }
  };

  const cycleSortOrder = () => {
    const orders: Array<'newest' | 'oldest' | 'priority' | 'tenant'> = ['newest', 'oldest', 'priority', 'tenant'];
    const currentIndex = orders.indexOf(sortOrder);
    const nextIndex = (currentIndex + 1) % orders.length;
    setSortOrder(orders[nextIndex]);
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 mb-6">
      <div className="relative flex-1">
        <i className="fas fa-search absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"></i>
        <input 
          type="text" 
          placeholder="חפש בקשה לפי נושא, דייר או דירה..." 
          className="w-full h-11 pr-10 pl-4 text-right border border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
          dir="rtl"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>
      
      <select 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-4 pl-10 appearance-none bg-white"
        value={statusFilter}
        onChange={(e) => setStatusFilter(e.target.value)}
        dir="rtl"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
          backgroundPosition: 'left 0.5rem center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '1.5em 1.5em'
        }}
      >
        <option value="all">כל הסטטוסים</option>
        <option value="pending">ממתין</option>
        <option value="in_progress">בטיפול</option>
        <option value="completed">הושלם</option>
      </select>
      
      <select 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-4 pl-10 appearance-none bg-white"
        value={priorityFilter}
        onChange={(e) => setPriorityFilter(e.target.value)}
        dir="rtl"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e")`,
          backgroundPosition: 'left 0.5rem center',
          backgroundRepeat: 'no-repeat',
          backgroundSize: '1.5em 1.5em'
        }}
      >
        <option value="all">כל העדיפויות</option>
        <option value="low">נמוך</option>
        <option value="medium">בינוני</option>
        <option value="urgent">דחוף</option>
      </select>
      
      <button 
        className="w-full md:w-48 h-11 border border-gray-300 text-gray-900 hover:bg-white hover:border-blue-400 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-2"
        onClick={cycleSortOrder}
      >
        <i className="fas fa-arrow-down"></i>
        {getSortLabel()}
      </button>
    </div>
  );
});

ServiceRequestsFilters.displayName = 'ServiceRequestsFilters';

export default ServiceRequestsFilters;
