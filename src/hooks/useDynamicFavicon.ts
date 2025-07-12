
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

    // Path to the contractor login/signup favicon
    const contractorAuthFavicon = '/lovable-uploads/d79e06bc-73c5-4098-9de2-9cae68ad0d09.png';

    // Show contractor/tenant favicon ONLY on dashboard routes
    const isContractorDashboard = location.pathname.startsWith('/contractor');
    const isTenantDashboard = location.pathname.startsWith('/tenant');
    const isContractorAuth = location.pathname.startsWith('/login-contractor') || location.pathname.startsWith('/signup-contractor');

    if (isContractorAuth) {
      faviconUrl = contractorAuthFavicon;
    } else if (profile?.role === 'contractor' && isContractorDashboard && contractorBranding?.favicon_url) {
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
