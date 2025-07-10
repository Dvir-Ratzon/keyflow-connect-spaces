
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Paperclip, Menu, X, FileText, Image, Video, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MarkdownRenderer from '@/components/chat/MarkdownRenderer';
import ChatFileDisplay from '@/components/chat/ChatFileDisplay';
import { useTenantProject } from '@/hooks/useTenantProject';
import { useTenantChat, type ChatMessage as DBChatMessage } from '@/hooks/useTenantChat';
import { useTenantChatById } from '@/hooks/useTenantChatById';
import { useTenantChats } from '@/hooks/useTenantChats';
import { useAuth } from '@/hooks/useAuth';
import TenantChatSidebar from './TenantChatSidebar';
import { useAdvancedDevice, useVirtualKeyboard } from '@/hooks/useAdvancedDevice';

interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
  isAiResponse?: boolean;
  files?: any[];
}

const TenantChatWindow = () => {
  const device = useAdvancedDevice();
  const { isKeyboardOpen, keyboardHeight, viewportHeight } = useVirtualKeyboard();
  
  const { data: projectData } = useTenantProject();
  const { user } = useAuth();
  const { chats, createChatAndReturnId } = useTenantChats();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Use the original hook for backwards compatibility when no chat is selected
  const { messages: fallbackMessages, isLoading: fallbackLoading, sendMessage: fallbackSendMessage, sendMessageWithFiles: fallbackSendFiles, isSending: fallbackSending, isAiTyping: fallbackAiTyping } = useTenantChat();
  
  // Use the new hook for specific chat when one is selected
  const { messages: chatMessages, isLoading: chatLoading, sendMessage: chatSendMessage, sendMessageWithFiles: chatSendFiles, isSending: chatSending, isAiTyping: chatAiTyping } = useTenantChatById(selectedChatId);

  // Determine which data to use
  const dbMessages = selectedChatId ? chatMessages : fallbackMessages;
  const isLoading = selectedChatId ? chatLoading : fallbackLoading;
  const sendMessage = selectedChatId ? chatSendMessage : fallbackSendMessage;
  const sendMessageWithFiles = selectedChatId ? chatSendFiles : fallbackSendFiles;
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
    console.log('📁 Files selected:', files?.length || 0);
    if (files && files.length > 0) {
      const fileArray = Array.from(files);
      console.log('📁 Setting selected files:', fileArray.map(f => f.name));
      setSelectedFiles(fileArray);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const sendFilesWithMessage = async () => {
    console.log('🚀 sendFilesWithMessage called with:', { 
      messageContent: inputMessage, 
      filesCount: selectedFiles.length 
    });
    
    if (!inputMessage.trim() && selectedFiles.length === 0) {
      console.log('❌ No content to send');
      return;
    }

    const messageContent = inputMessage;
    const filesToSend = [...selectedFiles];
    
    setInputMessage('');
    setSelectedFiles([]);

    try {
      console.log('📤 Sending message with files...');
      // If no chats exist, create one first
      if (chats.length === 0) {
        console.log('📝 Creating new chat first...');
        const newChatId = await createChatAndReturnId();
        setSelectedChatId(newChatId);
        // For new chat, use the specific chat function
        await chatSendFiles(messageContent, filesToSend);
      } else {
        console.log('📤 Using existing chat...');
        await sendMessageWithFiles(messageContent, filesToSend);
      }
      console.log('✅ Message sent successfully');
    } catch (error) {
      console.error('❌ Error sending message with files:', error);
      // Restore content on error
      setInputMessage(messageContent);
      setSelectedFiles(filesToSend);
    }
  };

  // Calculate dynamic height based on device and keyboard state
  const getChatHeight = () => {
    if (device.isMobile) {
      if (isKeyboardOpen) {
        // Use actual viewport height with minimal padding to prevent white space
        return `${Math.max(viewportHeight - 40, 200)}px`; // Keep input area visible with small padding
      }
      return 'calc(100dvh - 120px)'; // Account for welcome header
    }
    return 'calc(100vh - 170px)'; // Desktop fallback
  };

  return (
    <div 
      className={`
        bg-card 
        border 
        border-border 
        shadow-sm 
        w-full 
        flex 
        relative 
        overflow-hidden
        ${device.isMobile ? 'rounded-lg' : 'rounded-xl'}
      `}
      style={{ 
        height: getChatHeight(),
        // Remove transition for immediate keyboard response
        ...(device.isMobile && isKeyboardOpen ? {} : { transition: 'height 0.2s ease-out' }),
      }}
      dir="rtl"
    >
      {/* Sidebar Overlay - covers chat area when sidebar is open */}
      {isSidebarOpen && (
        <div 
          className="absolute inset-0 bg-black/50 z-40 backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Chat Sidebar - Responsive width and improved mobile UX */}
      <div className={`
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} 
        absolute 
        right-0 
        top-0 
        h-full 
        ${device.isMobile ? 'w-[85%] max-w-sm' : 'w-64'} 
        z-50 
        transition-transform duration-300 ease-in-out
        ${device.isMobile ? 'shadow-2xl' : 'shadow-lg'}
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
        {/* Chat Header - Mobile optimized */}
        <div className={`
          bg-gradient-to-l from-blue-50 to-indigo-50 
          border-b border-blue-100 
          flex-shrink-0 
          flex 
          items-center 
          gap-3
          ${device.isMobile ? 'p-3' : 'p-4'}
          ${device.hasNotch ? 'pt-safe-top' : ''}
        `}>
          {/* Menu Button - Touch optimized */}
          <Button
            variant="ghost"
            size={device.isMobile ? "default" : "sm"}
            onClick={() => setIsSidebarOpen(true)}
            className={`
              text-blue-700 hover:bg-blue-100 shrink-0
              ${device.isMobile ? 'min-w-[44px] min-h-[44px]' : ''}
            `}
          >
            <Menu className={device.isMobile ? "h-6 w-6" : "h-5 w-5"} />
          </Button>
          
          {/* Header Content - Responsive text */}
          <div className="flex-1 min-w-0">
            <h3 className={`
              font-semibold text-blue-900 truncate
              ${device.isMobile ? 'text-base' : 'text-base md:text-lg'}
            `}>
              צ'אט עם {contractorName}
            </h3>
            <p className={`
              text-blue-700 truncate
              ${device.isMobile ? 'text-xs' : 'text-xs md:text-sm'}
            `}>
              עוזר AI אוטומטי – מענה מיידי לשאלות ועזרה
            </p>
          </div>
        </div>

        {/* Messages Area - Mobile optimized scrolling */}
        <div className={`
          flex-1 
          overflow-y-auto 
          min-h-0
          ${device.isMobile ? 'p-3' : 'p-2 md:p-4'}
          ${device.isMobile ? 'space-y-3' : 'space-y-3 md:space-y-4'}
          ${device.isIOS ? 'webkit-overflow-scrolling-touch' : ''}
        `}
        style={{
          // Smooth scrolling for all devices
          scrollBehavior: 'smooth',
          // iOS specific optimizations
          ...(device.isIOS && { 
            WebkitOverflowScrolling: 'touch',
            transform: 'translate3d(0,0,0)', // Hardware acceleration
          }),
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
                      ${device.isMobile ? 'max-w-[85%]' : 'max-w-[85%] sm:max-w-xs lg:max-w-md'}
                      ${device.isMobile ? 'px-3 py-2' : 'px-3 md:px-4 py-2 md:py-3'}
                      rounded-lg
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
                    
                    {/* Display files if any */}
                    {message.files && message.files.length > 0 && (
                      <ChatFileDisplay files={message.files} isUserMessage={message.isUser} />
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
                  <div className="max-w-[85%] sm:max-w-xs lg:max-w-md px-3 md:px-4 py-2 md:py-3 rounded-lg bg-gray-100 text-gray-800 rounded-br-sm">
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

        {/* Input Area - Mobile keyboard optimized */}
        <div className={`
          border-t border-border 
          flex-shrink-0
          ${device.isMobile ? 'p-3' : 'p-2 md:p-4'}
          ${device.hasNotch && !isKeyboardOpen ? 'pb-safe-bottom' : ''}
          ${isKeyboardOpen ? 'pb-2' : ''}
        `}
        style={{
          // Prevent input from jumping when keyboard opens
          position: 'relative',
          zIndex: 10,
        }}
        >
          {/* Selected Files Preview */}
          {selectedFiles.length > 0 && (
            <div className="mb-3 p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">קבצים נבחרו:</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedFiles([])}
                  className="text-gray-500 hover:text-gray-700"
                >
                  נקה הכל
                </Button>
              </div>
              <div className="space-y-2">
                {selectedFiles.map((file, index) => (
                  <div key={index} className="flex items-center justify-between bg-white p-2 rounded border">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      {file.type.startsWith('image/') && <Image className="h-4 w-4 text-blue-500" />}
                      {file.type.startsWith('video/') && <Video className="h-4 w-4 text-purple-500" />}
                      {file.type.includes('pdf') && <FileText className="h-4 w-4 text-red-500" />}
                      {!file.type.startsWith('image/') && !file.type.startsWith('video/') && !file.type.includes('pdf') && (
                        <FileText className="h-4 w-4 text-gray-500" />
                      )}
                      <span className="text-sm text-gray-700 truncate">{file.name}</span>
                      <span className="text-xs text-gray-500">({(file.size / 1024 / 1024).toFixed(1)} MB)</span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                      className="text-red-500 hover:text-red-700 ml-2"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}
          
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
              size={device.isMobile ? "default" : "icon"}
              className={`
                shrink-0 border-border hover:bg-muted mb-1
                ${device.isMobile ? 'min-w-[44px] min-h-[44px] px-3' : ''}
              `}
            >
              <Paperclip className={device.isMobile ? "h-5 w-5" : "h-4 w-4"} />
            </Button>
            
            {/* Message Input */}
            <div className="flex-1">
              <Textarea
                ref={textareaRef}
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="הקלד הודעה..."
                className={`
                  ${device.isMobile ? 'min-h-[48px]' : 'min-h-[44px]'} 
                  max-h-32 
                  text-right 
                  border-input 
                  focus:border-ring 
                  focus:ring-1 
                  focus:ring-ring 
                  resize-none 
                  bg-background
                  ${device.isMobile ? 'text-base' : 'text-sm'}
                `}
                dir="rtl"
                disabled={isSending || isAiTyping}
                rows={1}
                style={{
                  // Prevent zoom on iOS
                  fontSize: device.isIOS && device.isMobile ? '16px' : undefined,
                }}
              />
            </div>
            
            {/* Send Button - Right side in RTL, mobile optimized */}
            <Button
              type="button"
              disabled={(!inputMessage.trim() && selectedFiles.length === 0) || isSending || isAiTyping}
              size={device.isMobile ? "default" : "icon"}
              className={`
                bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 mb-1
                ${device.isMobile ? 'min-w-[44px] min-h-[44px] px-3' : ''}
              `}
              onClick={(e) => {
                e.preventDefault();
                console.log('🎯 Send button clicked', { 
                  hasFiles: selectedFiles.length > 0, 
                  hasMessage: inputMessage.trim().length > 0 
                });
                
                if (selectedFiles.length > 0) {
                  sendFilesWithMessage();
                } else if (inputMessage.trim()) {
                  handleSendMessage(e);
                }
              }}
            >
              <Send className={device.isMobile ? "h-5 w-5" : "h-4 w-4"} />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TenantChatWindow;
