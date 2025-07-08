import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useTenantProject } from '@/hooks/useTenantProject';
import { useTenantChat, type ChatMessage as DBChatMessage } from '@/hooks/useTenantChat';
import { useTenantChatById } from '@/hooks/useTenantChatById';
import { useTenantChats } from '@/hooks/useTenantChats';
import { useAuth } from '@/hooks/useAuth';
import TenantChatSidebar from './TenantChatSidebar';

interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
  isAiResponse?: boolean;
}

const TenantChatWindow = () => {
  const { data: projectData } = useTenantProject();
  const { user } = useAuth();
  const { chats } = useTenantChats();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Use the original hook for backwards compatibility when no chat is selected
  const { messages: fallbackMessages, isLoading: fallbackLoading, sendMessage: fallbackSendMessage, isSending: fallbackSending } = useTenantChat();
  
  // Use the new hook for specific chat when one is selected
  const { messages: chatMessages, isLoading: chatLoading, sendMessage: chatSendMessage, isSending: chatSending } = useTenantChatById(selectedChatId);

  // Determine which data to use
  const dbMessages = selectedChatId ? chatMessages : fallbackMessages;
  const isLoading = selectedChatId ? chatLoading : fallbackLoading;
  const sendMessage = selectedChatId ? chatSendMessage : fallbackSendMessage;
  const isSending = selectedChatId ? chatSending : fallbackSending;

  // AI welcome message (always first)
  const welcomeMessage: ChatMessage = {
    id: 'welcome-ai',
    content: 'היי! אני כאן כדי לעזור 😊 תוכל לשאול אותי על דברים שקשורים לפרויקט, לקבל הדרכה על שימוש באפליקציה ולפתור בעיות נפוצות. ייתכן שלא אדע לענות על הכל – אבל תמיד אנסה לעזור הכי טוב שאוכל.',
    timestamp: new Date(),
    isUser: false,
    isAiResponse: true
  };

  // Convert DB messages to UI format and combine with welcome message
  const allMessages = useMemo(() => {
    const convertedDbMessages: ChatMessage[] = dbMessages.map((msg: DBChatMessage) => ({
      id: msg.id,
      content: msg.content,
      timestamp: new Date(msg.created_at),
      isUser: msg.user_id === user?.id && !msg.is_ai_response,
      isAiResponse: msg.is_ai_response
    }));

    return [welcomeMessage, ...convertedDbMessages];
  }, [dbMessages, user?.id]);

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [allMessages]);

  const contractorName = projectData?.contractor?.company_name || 'הקבלן';

  // Handle chat selection
  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId);
  };

  // Handle new chat creation
  const handleNewChat = () => {
    setSelectedChatId(null);
  };

  // Auto-select first chat if available and none is selected
  useEffect(() => {
    if (!selectedChatId && chats.length > 0) {
      setSelectedChatId(chats[0].id);
    }
  }, [chats, selectedChatId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || isSending) return;

    const messageContent = inputMessage;
    setInputMessage('');
    
    await sendMessage(messageContent);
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
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm w-full flex" style={{ height: 'calc(100vh - 170px)' }} dir="rtl">
      {/* Chat Sidebar */}
      <TenantChatSidebar
        selectedChatId={selectedChatId}
        onChatSelect={handleChatSelect}
        onNewChat={handleNewChat}
      />
      
      {/* Chat Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-tl-xl p-4 border-b border-blue-100 flex-shrink-0">
          <h3 className="font-semibold text-blue-900 text-lg">צ'אט עם {contractorName}</h3>
          <p className="text-blue-700 text-sm">צ'אט AI אוטומטי – מענה מיידי לשאלות נפוצות</p>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            allMessages.map((message) => (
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
            ))
          )}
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

    </div>
  );
};

export default TenantChatWindow;