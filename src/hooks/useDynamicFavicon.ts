
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { useTenantProject } from '@/hooks/useTenantProject';

export const useDynamicFavicon = () => {
  const { profile } = useAuth();
  const { branding: contractorBranding } = useContractorBranding();
  const { data: tenantProject } = useTenantProject();

  useEffect(() => {
    let faviconUrl = '/favicon.ico'; // Default favicon

    // For contractors, use their own favicon
    if (profile?.role === 'contractor' && contractorBranding?.favicon_url) {
      faviconUrl = contractorBranding.favicon_url + '?v=' + Date.now();
    }
    // For tenants, use their contractor's favicon
    else if (profile?.role === 'tenant' && tenantProject?.contractor?.favicon_url) {
      faviconUrl = tenantProject.contractor.favicon_url + '?v=' + Date.now();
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
  }, [profile, contractorBranding, tenantProject]);
};
