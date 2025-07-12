
import { ReactNode } from 'react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

interface WelcomeHeaderProps {
  contractorName?: string;
  isLoading?: boolean;
  leftActions?: ReactNode;
}

const WelcomeHeader = ({ contractorName, isLoading, leftActions }: WelcomeHeaderProps) => {
  const { branding } = useContractorBranding();
  
  // Get display name as fallback if no logo
  const getDisplayName = () => {
    if (branding?.company_name) {
      return branding.company_name;
    }
    return contractorName || 'דביר רצון';
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="text-center space-y-4" dir="rtl">
          <div className="animate-pulse">
            <div className="h-14 md:h-20 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-32 md:w-40 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100" dir="rtl">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Logo Section */}
        <div className="flex justify-center lg:justify-start flex-1">
          {branding?.company_logo_url ? (
            <img
              src={branding.company_logo_url + '?v=' + Date.now()}
              alt={`לוגו ${getDisplayName()}`}
              className="h-14 md:h-20 object-contain max-w-[240px] md:max-w-[320px]"
            />
          ) : (
            <div className="flex items-center justify-center h-14 md:h-20">
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">{getDisplayName()}</h1>
            </div>
          )}
        </div>
        
        {leftActions && (
          <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
            {leftActions}
          </div>
        )}
      </div>
    </div>
  );
};

export default WelcomeHeader;
