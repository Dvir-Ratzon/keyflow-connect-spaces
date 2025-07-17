import React, { useState, useRef, useEffect, useMemo, memo } from 'react';
import { Send, MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MarkdownRenderer from '@/components/chat/MarkdownRenderer';

import { useTenantProject } from '@/hooks/useTenantProject';
import { useTenantChat, type ChatMessage as DBChatMessage } from '@/hooks/useTenantChat';
import { useTenantChatById } from '@/hooks/useTenantChatById';
import { useTenantChats } from '@/hooks/useTenantChats';
import { useAuth } from '@/hooks/useAuth';
import TenantChatSidebar from './TenantChatSidebar';
import { useAdvancedDevice, useVirtualKeyboard } from '@/hooks/useAdvancedDevice';
import { tenantLogger } from '@/utils/logger';

interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
  isAiResponse?: boolean;
  files?: any[];
}

const TenantChatWindow = memo(() => {
  const device = useAdvancedDevice();
  const { isKeyboardOpen, keyboardHeight } = useVirtualKeyboard();
  
  const { data: projectData } = useTenantProject();
  const { user } = useAuth();
  const { chats, createChatAndReturnId } = useTenantChats();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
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
    content: `**ברוך הבא למערכת הדיירים!**

אם יש לך שאלה, בעיה, או סתם צריך עזרה – אני כאן בשבילך.

תוכל לקבל מידע על הפרויקט, לעקוב אחרי פניות שירות ולקבל הדרכה על השימוש באפליקציה.`,
    timestamp: new Date(),
    isUser: false,
    isAiResponse: true
  };

  // Convert DB messages to UI format and combine with welcome message
  const allMessages = useMemo(() => {
    const convertedDbMessages = dbMessages.map((msg: DBChatMessage) => ({
      id: msg.id,
      content: msg.content,
      timestamp: new Date(msg.created_at),
      isUser: msg.user_id === user?.id && !msg.is_ai_response,
      isAiResponse: msg.is_ai_response,
      files: msg.files || []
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
        tenantLogger.error('Error creating chat', error);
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

  return (
    <div className="w-full h-full flex relative" dir="rtl">
      {/* Mobile Chat - הצ'אט המובייל הקיים */}
      {device.isMobile && (
        <>
          {/* Chat Sidebar */}
          <TenantChatSidebar
            selectedChatId={selectedChatId}
            onChatSelect={handleChatSelect}
            onNewChat={handleNewChat}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
          
          {/* Chat Content */}
          <div className="flex-1 flex flex-col min-w-0 h-full bg-card border border-border shadow-sm rounded-lg overflow-hidden">
            {/* Chat Header - Fixed at top */}
            <div className="bg-gradient-to-l from-blue-50 to-indigo-50 border-b border-blue-100 flex-shrink-0 flex items-center gap-3 p-4 sticky top-0 z-10">
              {/* Menu Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarOpen(true)}
                className="text-blue-700 hover:bg-blue-100 shrink-0"
              >
                <MoreVertical className="h-5 w-5" />
              </Button>

              {/* Header Content */}
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-blue-900 truncate text-lg">
                  צ'אט עם {contractorName}
                </h3>
                <p className="text-blue-700 truncate text-sm">
                  עוזר AI אוטומטי – מענה מיידי לשאלות ועזרה
                </p>
              </div>
            </div>

            {/* Messages Area - Scrollable */}
            <div 
              className="flex-1 overflow-y-auto p-4 space-y-4 min-h-0 max-h-full"
              style={{
                scrollBehavior: 'smooth',
                touchAction: 'pan-y',
                WebkitOverflowScrolling: 'touch',
                paddingBottom: isKeyboardOpen ? `${keyboardHeight + 20}px` : '20px',
                overscrollBehavior: 'contain'
              }}
            >
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : (
                <>
                  {allMessages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`
                          max-w-[85%] px-4 py-3 rounded-lg
                          ${message.isUser
                            ? 'bg-primary text-primary-foreground rounded-bl-sm'
                            : 'bg-muted text-muted-foreground rounded-br-sm'
                          }
                        `}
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
                    <div className="flex justify-start">
                      <div className="max-w-[85%] px-4 py-3 rounded-lg bg-gray-100 text-gray-800 rounded-br-sm">
                        <div className="flex items-center space-x-2 rtl:space-x-reverse">
                          <div className="flex space-x-1 rtl:space-x-reverse">
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                          </div>
                          <span className="text-sm text-gray-500">מקליד...</span>
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area - Fixed at bottom */}
            <div className="border-t border-border flex-shrink-0 p-4 bg-card sticky bottom-0 z-10">
              <form onSubmit={handleSendMessage} className="flex gap-2 items-end" dir="rtl">
                <div className="flex-1">
                  <Textarea
                    ref={textareaRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="הקלד הודעה..."
                    className="min-h-[44px] max-h-32 text-right border-input focus:border-ring focus:ring-1 focus:ring-ring resize-none bg-background text-sm"
                    dir="rtl"
                    disabled={isSending || isAiTyping}
                    rows={1}
                    style={{
                      fontSize: device.isIOS && device.isMobile ? '16px' : undefined,
                    }}
                  />
                </div>
                
                <Button
                  type="submit"
                  disabled={!inputMessage.trim() || isSending || isAiTyping}
                  size="icon"
                  className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 mb-1"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </div>
          </div>
        </>
      )}

      {/* Web Chat - צ'אט חדש עבור web */}
      {!device.isMobile && (
        <div className="w-full max-w-4xl mx-auto bg-card border border-border shadow-lg rounded-lg overflow-hidden flex flex-col" style={{ height: '600px' }}>
          {/* Web Chat Header */}
          <div className="bg-gradient-to-l from-blue-50 to-indigo-50 border-b border-blue-100 flex-shrink-0 flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsSidebarOpen(true)}
                className="text-blue-700 hover:bg-blue-100"
              >
                <MoreVertical className="h-5 w-5" />
              </Button>
              <div>
                <h3 className="font-semibold text-blue-900 text-lg">
                  צ'אט עם {contractorName}
                </h3>
                <p className="text-blue-700 text-sm">
                  עוזר AI אוטומטי – מענה מיידי לשאלות ועזרה
                </p>
              </div>
            </div>
          </div>

          {/* Web Messages Area */}
          <div 
            className="flex-1 overflow-y-auto p-6 space-y-4"
            style={{
              scrollBehavior: 'smooth',
              overscrollBehavior: 'contain'
            }}
          >
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : (
              <>
                {allMessages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`
                        max-w-[70%] px-4 py-3 rounded-lg shadow-sm
                        ${message.isUser
                          ? 'bg-primary text-primary-foreground rounded-bl-sm'
                          : 'bg-muted text-muted-foreground rounded-br-sm border'
                        }
                      `}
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
                
                {/* AI Typing Indicator - Web */}
                {isAiTyping && (
                  <div className="flex justify-start">
                    <div className="max-w-[70%] px-4 py-3 rounded-lg bg-gray-100 text-gray-800 rounded-br-sm border shadow-sm">
                      <div className="flex items-center space-x-2 rtl:space-x-reverse">
                        <div className="flex space-x-1 rtl:space-x-reverse">
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                          <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        </div>
                        <span className="text-sm text-gray-500">מקליד...</span>
                      </div>
                    </div>
                  </div>
                )}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Web Input Area */}
          <div className="border-t border-border flex-shrink-0 p-4 bg-background">
            <form onSubmit={handleSendMessage} className="flex gap-3 items-end" dir="rtl">
              <div className="flex-1">
                <Textarea
                  ref={textareaRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="הקלד הודעה..."
                  className="min-h-[50px] max-h-32 text-right border-input focus:border-ring focus:ring-2 focus:ring-ring resize-none bg-background text-base rounded-lg"
                  dir="rtl"
                  disabled={isSending || isAiTyping}
                  rows={1}
                />
              </div>
              
              <Button
                type="submit"
                disabled={!inputMessage.trim() || isSending || isAiTyping}
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 px-6"
              >
                <Send className="h-5 w-5" />
              </Button>
            </form>
          </div>

          {/* Chat Sidebar for Web */}
          <TenantChatSidebar
            selectedChatId={selectedChatId}
            onChatSelect={handleChatSelect}
            onNewChat={handleNewChat}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
        </div>
      )}
    </div>
  );
});

TenantChatWindow.displayName = 'TenantChatWindow';

export default TenantChatWindow;