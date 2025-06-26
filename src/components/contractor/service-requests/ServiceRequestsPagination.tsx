
import React from 'react';
import { Button } from '@/components/ui/button';

interface ServiceRequestsPaginationProps {
  currentPage: number;
  totalPages: number;
  setCurrentPage: (page: number) => void;
}

const ServiceRequestsPagination: React.FC<ServiceRequestsPaginationProps> = ({
  currentPage,
  totalPages,
  setCurrentPage
}) => {
  if (totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex justify-center items-center gap-3 mt-12 bg-white p-6 rounded-2xl shadow-xl border-2 border-gray-100">
      <Button
        variant="outline"
        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
        disabled={currentPage === 1}
        className="h-12 px-6 border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all"
      >
        הקודם
      </Button>

      {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
        let pageNum;
        if (totalPages <= 5) {
          pageNum = i + 1;
        } else if (currentPage <= 3) {
          pageNum = i + 1;
        } else if (currentPage >= totalPages - 2) {
          pageNum = totalPages - 4 + i;
        } else {
          pageNum = currentPage - 2 + i;
        }

        return (
          <Button
            key={pageNum}
            onClick={() => setCurrentPage(pageNum)}
            variant={currentPage === pageNum ? "default" : "outline"}
            className={`w-12 h-12 border-2 transition-all ${
              currentPage === pageNum 
                ? 'bg-gradient-to-r from-blue-600 to-blue-700 text-white shadow-lg' 
                : 'border-gray-300 hover:border-blue-500 hover:bg-blue-50'
            }`}
          >
            {pageNum}
          </Button>
        );
      })}

      <Button
        variant="outline"
        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
        disabled={currentPage === totalPages}
        className="h-12 px-6 border-2 border-gray-300 hover:border-blue-500 hover:bg-blue-50 transition-all"
      >
        הבא
      </Button>
    </div>
  );
};

export default ServiceRequestsPagination;
