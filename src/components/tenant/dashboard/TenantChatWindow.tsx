
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Paperclip, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MarkdownRenderer from '@/components/chat/MarkdownRenderer';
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
  const { chats, createChatAndReturnId } = useTenantChats();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Use the original hook for backwards compatibility when no chat is selected
  const { messages: fallbackMessages, isLoading: fallbackLoading, sendMessage: fallbackSendMessage, isSending: fallbackSending, isAiTyping: fallbackAiTyping } = useTenantChat();
  
  // Use the new hook for specific chat when one is selected
  const { messages: chatMessages, isLoading: chatLoading, sendMessage: chatSendMessage, isSending: chatSending, isAiTyping: chatAiTyping } = useTenantChatById(selectedChatId);

  // Determine which data to use
  const dbMessages = selectedChatId ? chatMessages : fallbackMessages;
  const isLoading = selectedChatId ? chatLoading : fallbackLoading;
  const sendMessage = selectedChatId ? chatSendMessage : fallbackSendMessage;
  const isSending = selectedChatId ? chatSending : fallbackSending;
  const isAiTyping = selectedChatId ? chatAiTyping : fallbackAiTyping;

  // AI welcome message (always first)
  const welcomeMessage: ChatMessage = {
    id: 'welcome-ai',
    content: `היי! אני כאן כדי לעזור 😊 

**תוכל לשאול אותי על:**
- דברים שקשורים לפרויקט
- הדרכה על שימוש באפליקציה  
- פתרון בעיות נפוצות

**טיפים לשימוש:**
- השתמש ב-Shift+Enter למעבר שורה
- אני תומך בעיצוב טקסט בסיסי
- ייתכן שלא אדע לענות על הכל – אבל תמיד אנסה לעזור הכי טוב שאוכל

**אפשרויות עיצוב זמינות:**
- **בולד** עם כפולה כוכביות
- רשימות עם מקף בתחילת השורה
- כותרות עם ## בתחילת השורה`,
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

  // Handle initial load - prevent auto-scroll on first load
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsInitialLoad(false);
    }, 500);

    return () => clearTimeout(timer);
  }, []);

  // Auto-scroll to bottom when messages change - but NOT on initial load
  useEffect(() => {
    if (!isInitialLoad && (allMessages.length > 1 || isAiTyping)) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [allMessages, isInitialLoad, isAiTyping]);

  const contractorName = projectData?.contractor?.company_name || 'הקבלן';

  // Handle chat selection
  const handleChatSelect = (chatId: string) => {
    setSelectedChatId(chatId);
  };

  // Handle new chat creation
  const handleNewChat = (newChatId: string) => {
    if (newChatId === '') {
      setSelectedChatId(null);
    } else {
      setSelectedChatId(newChatId);
    }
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
    
    // If no chats exist, create one first
    if (chats.length === 0) {
      try {
        const newChatId = await createChatAndReturnId();
        setSelectedChatId(newChatId);
        
        // Send the message directly using the new chat ID
        await chatSendMessage(messageContent);
      } catch (error) {
        console.error('Error creating chat:', error);
        setInputMessage(messageContent); // Restore the message
      }
    } else {
      await sendMessage(messageContent);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSending && !isAiTyping) {
      e.preventDefault();
      handleSendMessage(e);
    }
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
    <div className="bg-white border border-gray-200 shadow-sm w-full flex relative h-[600px] md:h-[calc(100vh-170px)] overflow-hidden" dir="rtl">
      {/* Mobile Sidebar Overlay - Only covers chat area */}
      {isSidebarOpen && (
        <div 
          className="absolute inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Chat Sidebar - Responsive */}
      <div className={`
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} 
        md:translate-x-0 
        absolute md:relative 
        right-0 md:right-auto 
        top-0 md:top-auto 
        h-full md:h-auto 
        w-64 md:w-64 
        z-50 md:z-auto 
        transition-transform duration-300 ease-in-out
        md:transition-none
      `}>
        <TenantChatSidebar
          selectedChatId={selectedChatId}
          onChatSelect={(chatId) => {
            handleChatSelect(chatId);
            setIsSidebarOpen(false);
          }}
          onNewChat={(newChatId) => {
            handleNewChat(newChatId);
            setIsSidebarOpen(false);
          }}
        />
      </div>
      
      {/* Chat Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 p-3 md:p-4 border-b border-blue-100 flex-shrink-0 flex items-center gap-3">
          {/* Mobile Menu Button - Right side first in RTL */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(true)}
            className="md:hidden text-blue-700 hover:bg-blue-100 shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          {/* Header Content */}
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 text-base md:text-lg">צ'אט עם {contractorName}</h3>
            <p className="text-blue-700 text-xs md:text-sm">עוזר AI אוטומטי – מענה מיידי לשאלות ועזרה</p>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-2 md:p-4 space-y-3 md:space-y-4 min-h-0">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {allMessages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.isUser ? 'justify-start' : 'justify-end'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-xs lg:max-w-md px-3 md:px-4 py-2 md:py-3 rounded-lg ${
                      message.isUser
                        ? 'bg-blue-500 text-white rounded-br-sm'
                        : 'bg-gray-100 text-gray-800 rounded-bl-sm'
                    }`}
                  >
                    {message.isAiResponse || !message.isUser ? (
                      <MarkdownRenderer content={message.content} />
                    ) : (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                    )}
                    <p
                      className={`text-xs mt-2 ${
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
              
              {/* AI Typing Indicator */}
              {isAiTyping && (
                <div className="flex justify-end">
                  <div className="max-w-[85%] sm:max-w-xs lg:max-w-md px-3 md:px-4 py-2 md:py-3 rounded-lg bg-gray-100 text-gray-800 rounded-bl-sm">
                    <div className="flex items-center space-x-2 rtl:space-x-reverse">
                      <div className="flex space-x-1 rtl:space-x-reverse">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                      </div>
                      <span className="text-sm text-gray-500">AI מקליד...</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="border-t border-gray-200 p-2 md:p-4 flex-shrink-0">
          <form onSubmit={handleSendMessage} className="flex gap-2 items-end" dir="rtl">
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
              className="shrink-0 border-gray-300 hover:bg-gray-50 mb-1"
            >
              <Paperclip className="h-4 w-4" />
            </Button>
            
            {/* Message Input */}
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="הקלד הודעה... (Shift+Enter למעבר שורה)"
                className="min-h-[44px] max-h-32 text-right border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                dir="rtl"
                disabled={isSending || isAiTyping}
                rows={1}
              />
            </div>
            
            {/* Send Button - Right side in RTL */}
            <Button
              type="submit"
              disabled={!inputMessage.trim() || isSending || isAiTyping}
              size="icon"
              className="bg-blue-600 hover:bg-blue-700 text-white shrink-0 mb-1"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
          
          {/* Helper text */}
          <div className="text-xs text-gray-500 mt-2 text-center">
            Enter לשליחה • Shift+Enter למעבר שורה • תמיכה בעיצוב בסיסי (**בולד**, רשימות)
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantChatWindow;
