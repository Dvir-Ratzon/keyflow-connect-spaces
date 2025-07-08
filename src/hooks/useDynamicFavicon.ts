
import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { useTenantProject } from '@/hooks/useTenantProject';

export const useDynamicFavicon = () => {
  const { profile } = useAuth();
  const { branding } = useContractorBranding();
  const { data: projectTenant } = useTenantProject();

  useEffect(() => {
    const updateFavicon = (faviconUrl: string | null) => {
      // Remove existing favicon links
      const existingLinks = document.querySelectorAll('link[rel*="icon"]');
      existingLinks.forEach(link => link.remove());

      // Create new favicon link
      const link = document.createElement('link');
      link.rel = 'icon';
      
      if (faviconUrl) {
        link.href = faviconUrl;
        link.type = 'image/png';
      } else {
        // Use default favicon
        link.href = '/favicon.ico';
        link.type = 'image/x-icon';
      }

      document.head.appendChild(link);
    };

    // For contractors, use their own favicon
    if (profile?.role === 'contractor' && branding?.favicon_url) {
      updateFavicon(branding.favicon_url);
    }
    // For tenants, use their contractor's favicon
    else if (profile?.role === 'tenant' && projectTenant?.project?.contractor?.favicon_url) {
      updateFavicon(projectTenant.project.contractor.favicon_url);
    }
    // Use default favicon
    else {
      updateFavicon(null);
    }
  }, [profile?.role, branding?.favicon_url, projectTenant?.project?.contractor?.favicon_url]);
};
