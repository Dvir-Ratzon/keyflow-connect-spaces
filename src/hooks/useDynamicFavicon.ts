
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

    // List of auth/public routes where only the default favicon should be used
    const publicRoutes = [
      '/auth', '/login', '/register', '/login-contractor', '/signup-contractor', '/forgot-password', '/update-password', '/change-password', '/not-found', '/404', '/'
    ];
    // If the current route is a public/auth route, always use the default favicon
    if (publicRoutes.some((r) => location.pathname.startsWith(r))) {
      faviconUrl = '/favicon.ico';
    } else if (profile?.role === 'contractor' && contractorBranding?.favicon_url) {
      // For contractors, use their own favicon only in dashboard
      faviconUrl = contractorBranding.favicon_url + '?v=' + Date.now();
    } else if (profile?.role === 'tenant' && tenantProject?.contractor?.favicon_url) {
      // For tenants, use their contractor's favicon only in dashboard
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
  }, [profile, contractorBranding, tenantProject, location.pathname]);
};
