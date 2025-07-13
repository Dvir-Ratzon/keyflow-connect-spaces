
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
    const contractorAuthFavicon = 'https://vjxdmgcwnregxcfrlqaf.supabase.co/storage/v1/object/public/lovable-uploads/111111111.png';

    // Path to the tenant login/signup favicon
    const tenantAuthFavicon = 'https://vjxdmgcwnregxcfrlqaf.supabase.co/storage/v1/object/public/lovable-uploads//favicon-32x32.png%20green.png';

    // Show contractor/tenant favicon ONLY on dashboard routes
    const isContractorDashboard = location.pathname.startsWith('/contractor');
    const isTenantDashboard = location.pathname.startsWith('/tenant');
    const isContractorAuth = location.pathname.startsWith('/login-contractor') || location.pathname.startsWith('/signup-contractor');
    const isTenantAuth = location.pathname === '/auth' || location.pathname === '/login' || location.pathname === '/register';

    if (isContractorAuth) {
      faviconUrl = contractorAuthFavicon;
    } else if (isTenantAuth) {
      faviconUrl = tenantAuthFavicon;
    } else if (profile?.role === 'contractor' && isContractorDashboard && contractorBranding?.favicon_url) {
      faviconUrl = contractorBranding.favicon_url + '?v=' + Date.now();
    } else if (profile?.role === 'tenant' && isTenantDashboard && tenantProject?.contractor?.favicon_url) {
      faviconUrl = tenantProject.contractor.favicon_url + '?v=' + Date.now();
    } else {
      faviconUrl = '/favicon.ico';
    }

    // Remove all existing favicon tags to avoid duplicates and cache issues
    document.querySelectorAll('link[rel="icon"]').forEach(el => el.parentNode?.removeChild(el));

    // Create new favicon link
    const newFavicon = document.createElement('link');
    newFavicon.rel = 'icon';
    newFavicon.href = faviconUrl;
    document.head.appendChild(newFavicon);
  }, [profile, contractorBranding, tenantProject, location.pathname]);
};
