
import React from 'react';
import { Button } from '@/components/ui/button';
import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface TenantPaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const TenantPagination: React.FC<TenantPaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  return (
    <div className="flex justify-center items-center gap-2 mt-8">
      <Button
        variant="outline"
        size="icon"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className="rounded-full w-10 h-10 bg-white border-gray-200 hover:bg-gray-50 shadow-sm"
      >
        <ChevronRight className="w-5 h-5" />
      </Button>
      {Array.from({ length: totalPages }, (_, i) => (
        <Button
          key={i + 1}
          variant={currentPage === i + 1 ? 'default' : 'outline'}
          size="icon"
          onClick={() => onPageChange(i + 1)}
          className={`rounded-full w-10 h-10 text-lg font-semibold ${
            currentPage === i + 1 
              ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md' 
              : 'bg-white border-gray-200 text-gray-900 hover:bg-gray-50 shadow-sm'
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
        className="rounded-full w-10 h-10 bg-white border-gray-200 hover:bg-gray-50 shadow-sm"
      >
        <ChevronLeft className="w-5 h-5" />
      </Button>
    </div>
  );
};
