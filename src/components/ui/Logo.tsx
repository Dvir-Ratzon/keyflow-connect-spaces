
import { useContractorBranding } from '@/hooks/useContractorBranding';

interface LogoProps {
  className?: string;
}

export const Logo = ({ className = "" }: LogoProps) => {
  const { branding } = useContractorBranding();

  // If we have contractor branding with logo, use it
  if (branding?.company_logo_url) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <img 
          src={branding.company_logo_url}
          alt={`${branding.company_name || 'Keyflow'} Logo`}
          className="h-16 w-auto object-contain"
        />
      </div>
    );
  }

  // Fallback to default Keyflow logo (blue logo for login/signup pages)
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
