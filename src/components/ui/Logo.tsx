
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { useSystemBranding } from '@/hooks/useSystemBranding';
import { useAuth } from '@/hooks/useAuth';
import { useLocation } from 'react-router-dom';

interface LogoProps {
  className?: string;
}

export const Logo = ({ className = "" }: LogoProps) => {
  const { user } = useAuth();
  const location = useLocation();
  const { branding: contractorBranding } = useContractorBranding();
  const { branding: systemBranding } = useSystemBranding();

  // Force system branding on auth pages
  const isAuthPage = location.pathname.includes('/auth') || 
                     location.pathname.includes('/login') || 
                     location.pathname.includes('/register') ||
                     location.pathname.includes('/signup') ||
                     location.pathname.includes('/forgot-password') ||
                     location.pathname.includes('/update-password');

  if (isAuthPage && systemBranding?.logo_url) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img 
          src={systemBranding.logo_url}
          alt="Keyflow Logo"
          className="h-16 w-auto object-contain"
        />
      </div>
    );
  }

  // For authenticated users - show contractor branding if available
  if (user && contractorBranding?.company_logo_url) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img 
          src={contractorBranding.company_logo_url}
          alt={`${contractorBranding.company_name || 'Keyflow'} Logo`}
          className="h-16 w-auto object-contain"
        />
      </div>
    );
  }

  // For unauthenticated users (non-auth pages) - show system branding if available
  if (!user && systemBranding?.logo_url) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img 
          src={systemBranding.logo_url}
          alt="Keyflow Logo"
          className="h-16 w-auto object-contain"
        />
      </div>
    );
  }

  // Fallback to uploaded Keyflow logo
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img 
        src="/lovable-uploads/b70cdb18-6361-4fc0-b8fe-844bb83543bb.png"
        alt="Keyflow Logo"
        className="h-16 w-auto object-contain"
      />
    </div>
  );
};
