
import React, { memo } from 'react';

interface ServiceRequestsFiltersProps {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  statusFilter: string;
  setStatusFilter: (status: string) => void;
  priorityFilter: string;
  setPriorityFilter: (priority: string) => void;
  categoryFilter: string;
  setCategoryFilter: (category: string) => void;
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
  categoryFilter,
  setCategoryFilter,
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

  const getSortIcon = () => {
    switch (sortOrder) {
      case 'newest': return 'fas fa-arrow-down';
      case 'oldest': return 'fas fa-arrow-up';
      case 'priority': return 'fas fa-flag';
      case 'tenant': return 'fas fa-user';
      default: return 'fas fa-sort';
    }
  };

  const cycleSortOrder = () => {
    const orders: Array<'newest' | 'oldest' | 'priority' | 'tenant'> = ['newest', 'oldest', 'priority', 'tenant'];
    const currentIndex = orders.indexOf(sortOrder);
    const nextIndex = (currentIndex + 1) % orders.length;
    setSortOrder(orders[nextIndex]);
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 mb-6 transition-all duration-300 hover:shadow-xl">
      <div className="flex flex-col lg:flex-row gap-4">
        {/* Search Input */}
        <div className="relative flex-1">
          <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition-colors duration-200">
            <i className="fas fa-search text-lg"></i>
          </div>
          <input 
            type="text" 
            placeholder="חפש בקשה לפי נושא, דייר, דירה או תיאור..." 
            className="w-full h-12 pr-12 pl-4 text-right border-2 border-gray-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-300 text-gray-900 placeholder-gray-500 bg-gradient-to-l from-gray-50 to-white"
            dir="rtl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm('')}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors duration-200"
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
        
        {/* Status Filter */}
        <div className="relative">
          <select 
            className="w-full lg:w-52 h-12 border-2 border-gray-200 text-gray-900 hover:border-blue-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-12 pl-4 appearance-none bg-gradient-to-l from-gray-50 to-white font-medium"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            dir="rtl"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'left 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            <option value="all">🏷️ כל הסטטוסים</option>
            <option value="pending">⏳ ממתין</option>
            <option value="in_progress">🔧 בטיפול</option>
            <option value="completed">✅ הושלם</option>
            <option value="cancelled">❌ בוטל</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <i className="fas fa-flag text-gray-400"></i>
          </div>
        </div>
        
        {/* Priority Filter */}
        <div className="relative">
          <select 
            className="w-full lg:w-52 h-12 border-2 border-gray-200 text-gray-900 hover:border-orange-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-12 pl-4 appearance-none bg-gradient-to-l from-gray-50 to-white font-medium"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            dir="rtl"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'left 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            <option value="all">🎯 כל העדיפויות</option>
            <option value="low">⬇️ נמוך</option>
            <option value="medium">⚖️ בינוני</option>
            <option value="high">🔴 גבוה</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <i className="fas fa-exclamation-circle text-gray-400"></i>
          </div>
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select 
            className="w-full lg:w-52 h-12 border-2 border-gray-200 text-gray-900 hover:border-green-400 focus:border-green-500 focus:ring-4 focus:ring-green-100 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm pr-12 pl-4 appearance-none bg-gradient-to-l from-gray-50 to-white font-medium"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            dir="rtl"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='m6 8 4 4 4-4'/%3e%3c/svg%3e")`,
              backgroundPosition: 'left 0.75rem center',
              backgroundRepeat: 'no-repeat',
              backgroundSize: '1.5em 1.5em'
            }}
          >
            <option value="all">📋 כל הקטגוריות</option>
            <option value="electricity">⚡ חשמל</option>
            <option value="plumbing">🚰 אינסטלציה</option>
            <option value="hvac">❄️ מיזוג אוויר</option>
            <option value="gas">🔥 גז</option>
            <option value="dampness">💧 רטיבות</option>
            <option value="windows">🪟 חלונות</option>
            <option value="doors">🚪 דלתות</option>
            <option value="cleaning">🧽 ניקיון</option>
            <option value="painting">🎨 צביעה</option>
            <option value="other">📦 אחר</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
            <i className="fas fa-tags text-gray-400"></i>
          </div>
        </div>
        
        {/* Sort Button */}
        <button 
          className="w-full lg:w-52 h-12 border-2 border-gray-200 text-gray-900 hover:border-purple-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100 transition-all duration-300 shadow-sm hover:shadow-md rounded-xl text-sm flex items-center justify-center gap-3 bg-gradient-to-l from-gray-50 to-white font-medium hover:scale-105 active:scale-95"
          onClick={cycleSortOrder}
        >
          <i className={`${getSortIcon()} text-purple-500`}></i>
          <span>{getSortLabel()}</span>
        </button>
      </div>

      {/* Active Filters Summary */}
      {(searchTerm || statusFilter !== 'all' || priorityFilter !== 'all' || categoryFilter !== 'all') && (
        <div className="mt-4 pt-4 border-t border-gray-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-600 font-medium">סינון פעיל:</span>
            
            {searchTerm && (
              <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <i className="fas fa-search"></i>
                "{searchTerm}"
                <button onClick={() => setSearchTerm('')} className="text-blue-600 hover:text-blue-800 mr-1">
                  <i className="fas fa-times text-xs"></i>
                </button>
              </span>
            )}
            
            {statusFilter !== 'all' && (
              <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <i className="fas fa-flag"></i>
                {statusFilter === 'pending' ? 'ממתין' : statusFilter === 'in_progress' ? 'בטיפול' : statusFilter === 'completed' ? 'הושלם' : 'בוטל'}
                <button onClick={() => setStatusFilter('all')} className="text-green-600 hover:text-green-800 mr-1">
                  <i className="fas fa-times text-xs"></i>
                </button>
              </span>
            )}
            
            {priorityFilter !== 'all' && (
              <span className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <i className="fas fa-exclamation-circle"></i>
                {priorityFilter === 'high' ? 'גבוה' : priorityFilter === 'medium' ? 'בינוני' : 'נמוך'}
                <button onClick={() => setPriorityFilter('all')} className="text-orange-600 hover:text-orange-800 mr-1">
                  <i className="fas fa-times text-xs"></i>
                </button>
              </span>
            )}

            {categoryFilter !== 'all' && (
              <span className="bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                <i className="fas fa-tags"></i>
                {categoryFilter === 'electricity' ? 'חשמל' : 
                 categoryFilter === 'plumbing' ? 'אינסטלציה' :
                 categoryFilter === 'hvac' ? 'מיזוג אוויר' :
                 categoryFilter === 'gas' ? 'גז' :
                 categoryFilter === 'dampness' ? 'רטיבות' :
                 categoryFilter === 'windows' ? 'חלונות' :
                 categoryFilter === 'doors' ? 'דלתות' :
                 categoryFilter === 'cleaning' ? 'ניקיון' :
                 categoryFilter === 'painting' ? 'צביעה' : 'אחר'}
                <button onClick={() => setCategoryFilter('all')} className="text-purple-600 hover:text-purple-800 mr-1">
                  <i className="fas fa-times text-xs"></i>
                </button>
              </span>
            )}
            
            <button 
              onClick={() => {
                setSearchTerm('');
                setStatusFilter('all');
                setPriorityFilter('all');
                setCategoryFilter('all');
              }}
              className="text-gray-500 hover:text-red-600 text-xs font-medium flex items-center gap-1 px-2 py-1 hover:bg-red-50 rounded-lg transition-all duration-200"
            >
              <i className="fas fa-times"></i>
              נקה הכל
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

ServiceRequestsFilters.displayName = 'ServiceRequestsFilters';

export default ServiceRequestsFilters;
