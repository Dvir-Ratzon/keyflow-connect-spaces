
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronRight, ChevronLeft } from 'lucide-react';

interface ServiceRequestsPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

const ServiceRequestsPagination = memo(({
  currentPage,
  totalPages,
  onPageChange
}: ServiceRequestsPaginationProps) => {
  if (totalPages <= 1) return null;

  const getVisiblePages = () => {
    const pages = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, currentPage - 2);
      const end = Math.min(totalPages, start + maxVisible - 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  };

  return (
    <div className="flex justify-center items-center gap-2 mt-8">
      <Button
        className="rounded-full w-10 h-10 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        variant="outline"
        size="sm"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
      
      {getVisiblePages().map(page => (
        <Button
          key={page}
          className={`rounded-full w-10 h-10 text-lg font-semibold ${
            page === currentPage 
              ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' 
              : 'border border-gray-300 text-gray-900 hover:bg-blue-50 hover:border-blue-300'
          }`}
          onClick={() => onPageChange(page)}
          variant={page === currentPage ? "default" : "outline"}
          size="sm"
        >
          {page}
        </Button>
      ))}
      
      <Button
        className="rounded-full w-10 h-10 border border-gray-300 hover:bg-blue-50 hover:border-blue-300 transition-all duration-200"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        variant="outline"
        size="sm"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>
    </div>
  );
});

ServiceRequestsPagination.displayName = 'ServiceRequestsPagination';

export default ServiceRequestsPagination;
