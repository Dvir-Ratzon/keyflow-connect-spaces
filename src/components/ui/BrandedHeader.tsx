
import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '@/hooks/useAuth';
import { useContractorBranding } from '@/hooks/useContractorBranding';
import { Building2 } from 'lucide-react';

interface BrandedHeaderProps {
  contractorId?: string;
  showFullBranding?: boolean;
  className?: string;
}

const BrandedHeader = ({ 
  contractorId, 
  showFullBranding = false, 
  className = "" 
}: BrandedHeaderProps) => {
  const { profile } = useAuth();
  const { branding } = useContractorBranding();

  // Use contractor branding if available, otherwise use default
  const companyName = branding?.company_name || 'KeyFlow';
  const companyLogo = branding?.company_logo_url;
  const companyDescription = branding?.company_description;

  return (
    <div className={`flex items-center gap-4 ${className}`} dir="rtl">
      <div className="flex items-center gap-3">
        <Avatar className="h-10 w-10">
          <AvatarImage src={companyLogo} alt={`לוגו ${companyName}`} />
          <AvatarFallback className="bg-blue-600 text-white">
            {companyName ? companyName.charAt(0) : <Building2 className="h-5 w-5" />}
          </AvatarFallback>
        </Avatar>
        <div className="text-right">
          <h2 className="font-bold text-gray-900">{companyName}</h2>
          {showFullBranding && companyDescription && (
            <p className="text-sm text-gray-600 max-w-md">{companyDescription}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default BrandedHeader;
