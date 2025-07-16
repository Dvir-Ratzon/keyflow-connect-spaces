
import React, { useState, useCallback } from 'react';
import { PureMultimodalInput } from '@/components/ui/multimodal-ai-chat-input';
import { uiLogger } from '@/utils/logger';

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
    uiLogger.info('Tenant chat message sent', { 
      messageLength: input.length, 
      attachmentCount: attachments.length 
    });
    
    // Simulate AI response
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      uiLogger.debug('AI response simulation completed');
    }, 2000);
  }, []);

  const handleStopGenerating = useCallback(() => {
    uiLogger.debug('Chat generation stopped by user');
    setIsGenerating(false);
  }, []);

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-50 md:pr-64">
      <div className="max-w-6xl mx-auto p-4">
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
          disableAttachments={true}
        />
      </div>
    </div>
  );
};

export default TenantChatInterface;
