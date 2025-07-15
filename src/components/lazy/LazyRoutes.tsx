import React, { Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

// Lazy load heavy components
const ContractorHomePage = React.lazy(() => import('@/components/contractor/ContractorHomePage'));
const ContractorProjectsPage = React.lazy(() => import('@/components/contractor/ContractorProjectsPage'));
const ContractorServiceRequestsPage = React.lazy(() => import('@/components/contractor/ContractorServiceRequestsPage'));
const ContractorTenantsPageNew = React.lazy(() => import('@/components/contractor/ContractorTenantsPageNew'));
const ContractorMessagesPage = React.lazy(() => import('@/components/contractor/ContractorMessagesPage'));
const CSVImportPage = React.lazy(() => import('@/components/contractor/CSVImportPage'));

interface LazyRoutesProps {
  basePath: string;
}

export const LazyRoutes: React.FC<LazyRoutesProps> = ({ basePath }) => {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path={`${basePath}/`} element={<ContractorHomePage />} />
        <Route path={`${basePath}/projects`} element={<ContractorProjectsPage />} />
        <Route path={`${basePath}/service-requests`} element={<ContractorServiceRequestsPage />} />
        <Route path={`${basePath}/tenants`} element={<ContractorTenantsPageNew />} />
        <Route path={`${basePath}/messages`} element={<ContractorMessagesPage />} />
        <Route path={`${basePath}/csv-import`} element={<CSVImportPage />} />
      </Routes>
    </Suspense>
  );
};

export default LazyRoutes;