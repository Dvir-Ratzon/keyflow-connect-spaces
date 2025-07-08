import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTenantProject } from '@/hooks/useTenantProject';

interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
}

const TenantChatWindow = () => {
  const { data: projectData } = useTenantProject();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: 'היי! אני כאן כדי לעזור 😊 תוכל לשאול אותי על דברים שקשורים לפרויקט, לקבל הדרכה על שימוש באפליקציה ולפתור בעיות נפוצות. ייתכן שלא אדע לענות על הכל – אבל תמיד אנסה לעזור הכי טוב שאוכל.',
      timestamp: new Date(),
      isUser: false,
    }
  ]);
  const [inputMessage, setInputMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const contractorName = projectData?.contractor?.company_name || 'הקבלן';

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      timestamp: new Date(),
      isUser: true,
    };

    setMessages(prev => [...prev, newMessage]);
    setInputMessage('');

    // Simulate bot response
    setTimeout(() => {
      const botResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: 'תודה על הפנייה. אעביר את הבקשה לקבלן ואחזור אליך בהקדם.',
        timestamp: new Date(),
        isUser: false,
      };
      setMessages(prev => [...prev, botResponse]);
    }, 1000);
  };

  const handleFileUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      // Handle file upload logic here
      console.log('Files selected:', files);
      // You can add file upload functionality here
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm w-full flex flex-col" style={{ height: 'calc(100vh - 170px)' }} dir="rtl">
      {/* Chat Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-t-xl p-4 border-b border-blue-100 flex-shrink-0">
        <h3 className="font-semibold text-blue-900 text-lg">צ'אט עם {contractorName}</h3>
        <p className="text-blue-700 text-sm">צ'אט AI אוטומטי – מענה מיידי לשאלות נפוצות</p>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.isUser ? 'justify-start' : 'justify-end'}`}
          >
            <div
              className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                message.isUser
                  ? 'bg-blue-500 text-white rounded-br-sm'
                  : 'bg-gray-100 text-gray-800 rounded-bl-sm'
              }`}
            >
              <p className="text-sm">{message.content}</p>
              <p
                className={`text-xs mt-1 ${
                  message.isUser ? 'text-blue-100' : 'text-gray-500'
                }`}
              >
                {message.timestamp.toLocaleTimeString('he-IL', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="border-t border-gray-200 p-4 flex-shrink-0">
        <form onSubmit={handleSendMessage} className="flex gap-2 items-center" dir="rtl">
          {/* File Upload Button - Left side in RTL */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
            multiple
            accept="image/*,video/*,audio/*,.pdf,.doc,.docx"
          />
          <Button
            type="button"
            onClick={handleFileUpload}
            variant="outline"
            size="icon"
            className="shrink-0 border-gray-300 hover:bg-gray-50"
          >
            <Paperclip className="h-4 w-4" />
          </Button>
          
          {/* Message Input */}
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="הקלד הודעה..."
            className="flex-1 text-right border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            dir="rtl"
          />
          
          {/* Send Button - Right side in RTL */}
          <Button
            type="submit"
            disabled={!inputMessage.trim()}
            size="icon"
            className="bg-blue-600 hover:bg-blue-700 text-white shrink-0"
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>
    </div>
  );
};

export default TenantChatWindow;