
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { useTenantProject } from '@/hooks/useTenantProject';
import { useLocation } from 'react-router-dom';

export const useDynamicFavicon = () => {
  const { profile } = useAuth();
  const { branding: contractorBranding } = useContractorBranding();
  const { data: tenantProject } = useTenantProject();
  const location = useLocation();

  useEffect(() => {
    let faviconUrl = '/favicon.ico'; // Default favicon

    // Show contractor/tenant favicon ONLY on dashboard routes
    const isContractorDashboard = location.pathname.startsWith('/contractor');
    const isTenantDashboard = location.pathname.startsWith('/tenant');

    if (profile?.role === 'contractor' && isContractorDashboard && contractorBranding?.favicon_url) {
      faviconUrl = contractorBranding.favicon_url + '?v=' + Date.now();
    } else if (profile?.role === 'tenant' && isTenantDashboard && tenantProject?.contractor?.favicon_url) {
      faviconUrl = tenantProject.contractor.favicon_url + '?v=' + Date.now();
    } else {
      faviconUrl = '/favicon.ico';
    }

    // Update the favicon in the DOM
    const existingFavicon = document.querySelector('link[rel="icon"]') as HTMLLinkElement;
    if (existingFavicon) {
      existingFavicon.href = faviconUrl;
    } else {
      // Create new favicon link if it doesn't exist
      const newFavicon = document.createElement('link');
      newFavicon.rel = 'icon';
      newFavicon.href = faviconUrl;
      document.head.appendChild(newFavicon);
    }
  }, [profile, contractorBranding, tenantProject, location.pathname]);
};
