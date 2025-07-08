
import React, { useState, useCallback } from 'react';
import { PureMultimodalInput } from '@/components/ui/multimodal-ai-chat-input';

interface Attachment {
  url: string;
  name: string;
  contentType: string;
  size: number;
}

interface UIMessage {
  id: string;
  content: string;
  role: string;
  attachments?: Attachment[];
}

const TenantChatInterface = () => {
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [chatId] = useState('tenant-chat');
  const [messages] = useState<UIMessage[]>([]);

  const handleSendMessage = useCallback(({ input, attachments }: { input: string; attachments: Attachment[] }) => {
    console.log('📨 שליחת הודעה:', input);
    console.log('📎 קבצים מצורפים:', attachments);
    
    // Simulate AI response
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      console.log('🤖 תגובת AI מדומה');
    }, 2000);
  }, []);

  const handleStopGenerating = useCallback(() => {
    console.log('⏹️ עצירת יצירת תגובה');
    setIsGenerating(false);
  }, []);

  return (
    <div className="fixed bottom-0 left-1/2 transform -translate-x-1/2 bg-white border-t border-gray-200 shadow-lg z-50 w-full max-w-6xl">
      <div className="p-4">
        <PureMultimodalInput
          chatId={chatId}
          messages={messages}
          attachments={attachments}
          setAttachments={setAttachments}
          onSendMessage={handleSendMessage}
          onStopGenerating={handleStopGenerating}
          isGenerating={isGenerating}
          canSend={true}
          selectedVisibilityType="private"
          className="w-full"
        />
      </div>
    </div>
  );
};

export default TenantChatInterface;
