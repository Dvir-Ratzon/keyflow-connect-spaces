
import { lazy } from 'react';

// Lazy load dashboard components
export const TenantDashboard = lazy(() => import('@/components/dashboards/TenantDashboard'));
export const ContractorDashboard = lazy(() => import('@/components/dashboards/ContractorDashboard'));

// Lazy load main tenant pages
export const TenantHomePage = lazy(() => import('@/components/tenant/TenantHomePage'));
export const TenantServiceRequestsPage = lazy(() => import('@/components/tenant/TenantServiceRequestsPage'));
export const TenantAnnouncementsPage = lazy(() => import('@/components/tenant/TenantAnnouncementsPage'));
export const TenantSettingsPage = lazy(() => import('@/components/tenant/TenantSettingsPage'));

// Lazy load contractor pages
export const ContractorHomePage = lazy(() => import('@/components/contractor/ContractorHomePage'));
export const ContractorServiceRequestsPage = lazy(() => import('@/components/contractor/ContractorServiceRequestsPage'));
export const ContractorProjectsPage = lazy(() => import('@/components/contractor/ContractorProjectsPage'));
export const ContractorTenantsPage = lazy(() => import('@/components/contractor/ContractorTenantsPage'));
export const ContractorSettingsPage = lazy(() => import('@/components/contractor/ContractorSettingsPage'));
