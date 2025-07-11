import { useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { useSystemBranding } from '@/hooks/useSystemBranding';

export const useDynamicFavicon = () => {
  const { user, profile } = useAuth();
  const { branding: contractorBranding } = useContractorBranding();
  const { branding: systemBranding } = useSystemBranding();

  useEffect(() => {
    let faviconUrl = '/favicon.ico'; // Default favicon

    // For authenticated users - use contractor favicon if available
    if (user && profile?.role === 'contractor' && contractorBranding?.favicon_url) {
      faviconUrl = contractorBranding.favicon_url;
    }
    // For authenticated tenants - use their contractor's favicon if available  
    else if (user && profile?.role === 'tenant') {
      // Note: We would need tenant's contractor info for this
      // For now, keep default
    }
    // For unauthenticated users - use system favicon if available
    else if (!user && systemBranding?.favicon_url) {
      faviconUrl = systemBranding.favicon_url;
    }

    // Update favicon
    const faviconLink = document.querySelector("link[rel*='icon']") as HTMLLinkElement;
    if (faviconLink) {
      faviconLink.href = faviconUrl;
    } else {
      // Create favicon link if it doesn't exist
      const newFaviconLink = document.createElement('link');
      newFaviconLink.rel = 'icon';
      newFaviconLink.href = faviconUrl;
      document.head.appendChild(newFaviconLink);
    }
  }, [user, profile, contractorBranding, systemBranding]);
};
