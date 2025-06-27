
import { Building2, Sparkles, BarChart3 } from 'lucide-react';
import { ReactNode } from 'react';

interface WelcomeHeaderProps {
  contractorName?: string;
  isLoading?: boolean;
  leftActions?: ReactNode;
}

const WelcomeHeader = ({ contractorName, isLoading, leftActions }: WelcomeHeaderProps) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8">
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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-8" dir="rtl">
      <div className="flex justify-between items-center w-full">
        <div className="flex flex-col items-start text-right gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-yellow-400" />
            <h1 className="text-3xl font-bold bg-gradient-to-l from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
              שלום, {contractorName || 'דביר רצון'}!
            </h1>
          </div>
          <p className="text-gray-600 text-lg font-medium">
            הנה מבט מהיר על הפרויקטים והפעילות שלך
          </p>
          <div className="flex items-center gap-2 text-gray-600">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
          </div>
        </div>
        
        {leftActions && (
          <div className="flex items-center gap-3">
            {leftActions}
          </div>
        )}
      </div>
    </div>
  );
};

export default WelcomeHeader;
