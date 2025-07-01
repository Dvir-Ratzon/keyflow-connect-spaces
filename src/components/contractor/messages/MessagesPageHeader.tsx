import { MessageCircle, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MessagesPageHeaderProps {
  onNewMessage?: () => void;
}

const MessagesPageHeader = ({ onNewMessage }: MessagesPageHeaderProps) => {
  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            <MessageCircle className="h-8 w-8 text-blue-600" />
            הודעות ועדכונים
          </h1>
          <p className="text-gray-600 mb-2">נהל הודעות ועדכונים לדיירים בפרויקטים שלך</p>
          <div className="flex items-center gap-2 text-gray-600">
            <Plus className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">שלח עדכונים לכל הדיירים או לפרויקט ספציפי</span>
          </div>
        </div>
        
        {onNewMessage && (
          <div className="flex flex-col sm:flex-row gap-3">
            <Button 
              className="gap-2 bg-blue-600 hover:bg-blue-700 shadow-md transition-all duration-200 hover:shadow-lg"
              onClick={onNewMessage}
            >
              <Plus className="h-4 w-4" />
              הודעה חדשה
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessagesPageHeader;
