
import { Building2, Sparkles, BarChart3 } from 'lucide-react';
import { ReactNode } from 'react';
import { useContractorBranding } from '@/hooks/useContractorBranding';

interface WelcomeHeaderProps {
  contractorName?: string;
  isLoading?: boolean;
  leftActions?: ReactNode;
}

const WelcomeHeader = ({ contractorName, isLoading, leftActions }: WelcomeHeaderProps) => {
  const { branding } = useContractorBranding();
  
  // Get display name - prefer company name over contractor name
  const getDisplayName = () => {
    if (branding?.company_name) {
      return branding.company_name;
    }
    return contractorName || 'דביר רצון';
  };

  if (isLoading) {
    return (
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
        <div className="text-right space-y-4" dir="rtl">
          <div className="animate-pulse">
            <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-80 mb-3 mr-auto"></div>
            <div className="h-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-96 mr-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100" dir="rtl">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <Building2 className="h-8 w-8 text-blue-600" />
            שלום, {getDisplayName()}!
          </h1>
          <p className="text-gray-600 mb-2">הנה מבט מהיר על הפרויקטים והפעילות שלך</p>
          <div className="flex items-center gap-2 text-gray-600">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
          </div>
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
