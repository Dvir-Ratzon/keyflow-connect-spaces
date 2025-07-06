
import React from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

interface ChatHeaderProps {
  title: string;
  subtitle: string;
  onClose: () => void;
}

const ChatHeader = ({ title, subtitle, onClose }: ChatHeaderProps) => {
  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-t-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
          <MessageCircle className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-lg truncate">{title}</h3>
          <p className="text-blue-100 text-sm">{subtitle}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={onClose}
          className="text-white hover:bg-white/20 h-8 w-8 p-0"
        >
          ×
        </Button>
      </div>
    </div>
  );
};

export default ChatHeader;
