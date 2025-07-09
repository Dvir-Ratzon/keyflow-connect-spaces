import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Send, Paperclip, Menu, X, FileText, Image, Video, Download, MessageSquare, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import MarkdownRenderer from '@/components/chat/MarkdownRenderer';
import ChatFileDisplay from '@/components/chat/ChatFileDisplay';
import { useTenantProject } from '@/hooks/useTenantProject';
import { useTenantChat, type ChatMessage as DBChatMessage } from '@/hooks/useTenantChat';
import { useTenantChatById } from '@/hooks/useTenantChatById';
import { useTenantChats } from '@/hooks/useTenantChats';
import { useAuth } from '@/hooks/useAuth';
import { useIssueTracking, type ChatIssue } from '@/hooks/useIssueTracking';
import TenantChatSidebar from './TenantChatSidebar';
import IssuesSummaryPanel from './IssuesSummaryPanel';
import { toast } from 'sonner';

interface ChatMessage {
  id: string;
  content: string;
  timestamp: Date;
  isUser: boolean;
  isAiResponse?: boolean;
  files?: any[];
}

const TenantChatWindow = () => {
  const { data: projectData } = useTenantProject();
  const { user } = useAuth();
  const { chats, createChatAndReturnId } = useTenantChats();
  const { extractIssuesFromChat, convertIssueToServiceRequest, isExtracting } = useIssueTracking();
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [inputMessage, setInputMessage] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [chatIssues, setChatIssues] = useState<ChatIssue[]>([]);
  const [showIssuesSummary, setShowIssuesSummary] = useState(false);
  const [isConvertingIssue, setIsConvertingIssue] = useState(false);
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

אני כאן לעזור לך עם כל שאלה או בעיה שיש לך בדירה.

**מה אני יכול לעזור בו:**
- מעקב אחר בעיות ותקלות שאתה מדווח
- סיכום כל הבעיות שהוזכרו בשיחה
- המרה של בעיות לפניות שירות פורמליות
- מענה מיידי לשאלות כלליות

אם יש לך בעיה או שאלה - פשוט כתב לי!`,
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

  // Extract issues from messages when they change
  useEffect(() => {
    if (dbMessages && dbMessages.length > 0) {
      extractIssuesFromChat(dbMessages).then(issues => {
        setChatIssues(issues);
        if (issues.length > 0 && !showIssuesSummary) {
          setShowIssuesSummary(true);
        }
      });
    }
  }, [dbMessages, extractIssuesFromChat]);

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

  // Handle converting issue to service request
  const handleConvertIssueToServiceRequest = async (issue: ChatIssue) => {
    if (!projectData?.id || !projectData?.contractor?.id) {
      toast.error('לא ניתן ליצור פנייה כרגע');
      return;
    }

    try {
      setIsConvertingIssue(true);
      await convertIssueToServiceRequest(issue, projectData.id, projectData.contractor.id);
      toast.success('פנייה נוצרה בהצלחה מהבעיה שדווחה');
      
      // Update issue status
      setChatIssues(prev => prev.map(i => 
        i.id === issue.id ? { ...i, status: 'addressed' as const } : i
      ));
    } catch (error) {
      console.error('Error converting issue:', error);
      toast.error('שגיאה ביצירת הפנייה');
    } finally {
      setIsConvertingIssue(false);
    }
  };

  // Handle extracting issues on demand
  const handleExtractIssues = async () => {
    if (dbMessages && dbMessages.length > 0) {
      const issues = await extractIssuesFromChat(dbMessages);
      setChatIssues(issues);
      setShowIssuesSummary(true);
      if (issues.length > 0) {
        toast.success(`נמצאו ${issues.length} בעיות בשיחה`);
      } else {
        toast.info('לא נמצאו בעיות בשיחה הנוכחית');
      }
    }
  };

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

  return (
    <div className="bg-white border border-gray-200 shadow-sm w-full flex flex-col relative h-[600px] md:h-[calc(100vh-170px)] overflow-hidden" dir="rtl">
      {/* Sidebar Overlay - covers chat area when sidebar is open */}
      {isSidebarOpen && (
        <div 
          className="absolute inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
      
      {/* Chat Sidebar - Always hidden by default, opened by menu button */}
      <div className={`
        ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full'} 
        absolute 
        right-0 
        top-0 
        h-full 
        w-64 
        z-50 
        transition-transform duration-300 ease-in-out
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
      
      {/* Main Chat Container */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Chat Header */}
        <div className="bg-gradient-to-l from-blue-50 to-indigo-50 p-3 md:p-4 border-b border-blue-100 flex-shrink-0 flex items-center gap-3">
          {/* Menu Button - Always visible */}
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsSidebarOpen(true)}
            className="text-blue-700 hover:bg-blue-100 shrink-0"
          >
            <Menu className="h-5 w-5" />
          </Button>
          
          {/* Header Content */}
          <div className="flex-1">
            <h3 className="font-semibold text-blue-900 text-base md:text-lg">צ'אט עם {contractorName}</h3>
            <p className="text-blue-700 text-xs md:text-sm">עוזר AI אוטומטי – מענה מיידי לשאלות ועזרה</p>
          </div>

          {/* Issue tracking button */}
          <Button
            variant="outline"
            size="sm"
            onClick={handleExtractIssues}
            disabled={isExtracting}
            className="text-blue-700 border-blue-300 hover:bg-blue-100 shrink-0"
          >
            <AlertTriangle className="h-4 w-4 ml-1" />
            {isExtracting ? 'מחלץ...' : 'חלץ בעיות'}
          </Button>
        </div>

        {/* Issues Summary Panel */}
        {showIssuesSummary && chatIssues.length > 0 && (
          <div className="p-4 border-b border-gray-200 bg-gray-50">
            <IssuesSummaryPanel 
              issues={chatIssues}
              onConvertToServiceRequest={handleConvertIssueToServiceRequest}
              isConverting={isConvertingIssue}
            />
          </div>
        )}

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
                  className={`flex ${message.isUser ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-xs lg:max-w-md px-3 md:px-4 py-2 md:py-3 rounded-lg ${
                      message.isUser
                        ? 'bg-blue-500 text-white rounded-bl-sm'
                        : 'bg-gray-100 text-gray-800 rounded-br-sm'
                    }`}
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

        {/* Input Area */}
        <div className="border-t border-gray-200 p-2 md:p-4 flex-shrink-0">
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
                placeholder="הקלד הודעה..."
                className="min-h-[44px] max-h-32 text-right border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none"
                dir="rtl"
                disabled={isSending || isAiTyping}
                rows={1}
              />
            </div>
            
            {/* Send Button - Right side in RTL */}
            <Button
              type="button"
              disabled={(!inputMessage.trim() && selectedFiles.length === 0) || isSending || isAiTyping}
              size="icon"
              className="bg-blue-600 hover:bg-blue-700 text-white shrink-0 mb-1"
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
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default TenantChatWindow;
