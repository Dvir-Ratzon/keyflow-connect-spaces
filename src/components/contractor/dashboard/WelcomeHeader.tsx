
import { Building2, Sparkles, BarChart3 } from 'lucide-react';

interface WelcomeHeaderProps {
  contractorName?: string;
  isLoading?: boolean;
}

const WelcomeHeader = ({ contractorName, isLoading }: WelcomeHeaderProps) => {
  if (isLoading) {
    return (
      <div className="text-right space-y-4">
        <div className="animate-pulse">
          <div className="h-8 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-80 mb-3"></div>
          <div className="h-6 bg-gradient-to-r from-gray-200 to-gray-300 rounded-lg w-96"></div>
        </div>
      </div>
    );
  }

  const firstName = contractorName?.split(' ')[0] || 'קבלן';
  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'בוקר טוב' : currentHour < 18 ? 'צהריים טובים' : 'ערב טוב';

  return (
    <div className="text-right space-y-4">
      <div className="flex items-center gap-3 justify-end">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-l from-blue-600 via-purple-600 to-blue-800 bg-clip-text text-transparent">
            {greeting}, {firstName}! 
            <Sparkles className="inline-block h-7 w-7 text-yellow-400 mr-2" />
          </h1>
          <p className="text-gray-600 text-lg font-medium">
            הנה מבט מהיר על הפרויקטים והפעילות שלך
          </p>
        </div>
        <div className="bg-gradient-to-br from-blue-100 to-purple-100 p-4 rounded-2xl">
          <Building2 className="h-10 w-10 text-blue-600" />
        </div>
      </div>
      
      {/* Quick stats preview */}
      <div className="flex items-center gap-6 pt-4 border-t border-gray-100">
        <div className="flex items-center gap-2 text-gray-600">
          <BarChart3 className="h-5 w-5 text-blue-500" />
          <span className="text-sm font-medium">נתונים מעודכנים בזמן אמת</span>
        </div>
        <div className="text-xs text-gray-400 bg-gray-50 px-3 py-1 rounded-full">
          עודכן לאחרונה: {new Date().toLocaleTimeString('he-IL', { 
            hour: '2-digit', 
            minute: '2-digit' 
          })}
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;
