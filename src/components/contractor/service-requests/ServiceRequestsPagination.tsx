
import React, { memo } from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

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

  return (
    <div className="flex justify-center items-center gap-2 mt-6">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="rounded-full w-10 h-10"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
      
      {Array.from({ length: totalPages }, (_, i) => (
        <Button
          key={i + 1}
          variant={currentPage === i + 1 ? 'default' : 'outline'}
          size="icon"
          onClick={() => onPageChange(i + 1)}
          className={`rounded-full w-10 h-10 ${
            currentPage === i + 1 ? 'bg-blue-600 text-white' : ''
          }`}
        >
          {i + 1}
        </Button>
      ))}
      
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="rounded-full w-10 h-10"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>
    </div>
  );
});

ServiceRequestsPagination.displayName = 'ServiceRequestsPagination';

export default ServiceRequestsPagination;
