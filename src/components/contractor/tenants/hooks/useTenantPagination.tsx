
import { useState, useMemo } from 'react';
import { TenantWithProjectData } from '@/hooks/contractor/types';

export const useTenantPagination = (filteredTenants: TenantWithProjectData[], itemsPerPage: number = 8) => {
  const [currentPage, setCurrentPage] = useState(1);

  const paginatedData = useMemo(() => {
    const indexOfLastItem = currentPage * itemsPerPage;
    const indexOfFirstItem = indexOfLastItem - itemsPerPage;
    const currentItems = filteredTenants.slice(indexOfFirstItem, indexOfLastItem);
    const totalPages = Math.ceil(filteredTenants.length / itemsPerPage);

    return {
      currentItems,
      totalPages,
      indexOfFirstItem,
      indexOfLastItem,
    };
  }, [filteredTenants, currentPage, itemsPerPage]);

  const handlePageChange = (pageNumber: number) => {
    setCurrentPage(pageNumber);
  };

  return {
    currentPage,
    handlePageChange,
    ...paginatedData,
  };
};
