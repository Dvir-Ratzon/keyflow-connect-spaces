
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

  // Fallback to default Keyflow logo
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="bg-blue-600 text-white text-2xl h-16 w-16 flex items-center justify-center rounded-lg">
        K
      </div>
    </div>
  );
};
