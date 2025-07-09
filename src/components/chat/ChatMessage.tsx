
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Lock } from 'lucide-react';
import MessageFiles from '@/components/shared/MessageFiles';
import MarkdownRenderer from './MarkdownRenderer';
import { ServiceRequestResponse, ServiceRequestData } from '@/types/serviceRequests';

interface ChatMessageProps {
  message: ServiceRequestResponse | ServiceRequestData;
  isContractorMessage: boolean;
  authorName: string;
  isOriginalRequest?: boolean;
  formatDateTime: (dateString: string) => string;
}

const ChatMessage = ({ 
  message, 
  isContractorMessage, 
  authorName, 
  isOriginalRequest = false,
  formatDateTime 
}: ChatMessageProps) => {
  const isResponse = 'message' in message;

  return (
    <div className={`flex ${isContractorMessage ? 'justify-end' : 'justify-start'} animate-fade-in`}>
      <div className={`max-w-[75%] ${isContractorMessage ? 'order-1' : 'order-2'}`}>
        <div className={`rounded-2xl px-4 py-3 shadow-sm ${
          isContractorMessage 
            ? 'bg-blue-600 text-white rounded-tl-md' 
            : 'bg-white text-gray-800 rounded-tr-md'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className={`text-xs font-medium ${
              isContractorMessage ? 'text-blue-100' : 'text-gray-600'
            }`}>
              {authorName}
            </span>
            {isOriginalRequest && (
              <Badge variant="secondary" className="text-xs">
                בקשת שירות מקורית
              </Badge>
            )}
            {isResponse && (message as ServiceRequestResponse).is_internal && (
              <div className="flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <Badge variant="secondary" className="text-xs">
                  פנימי
                </Badge>
              </div>
            )}
          </div>

          {isOriginalRequest ? (
            <div>
              <div className="font-semibold text-sm mb-2">{(message as ServiceRequestData).title}</div>
              <MarkdownRenderer 
                content={(message as ServiceRequestData).description}
                className="whitespace-pre-wrap break-words"
              />
              {(message as ServiceRequestData).service_request_files && (
                <MessageFiles files={(message as ServiceRequestData).service_request_files.map(file => ({
                  ...file,
                  response_id: ''
                }))} />
              )}
            </div>
          ) : (
            <div>
              <MarkdownRenderer 
                content={(message as ServiceRequestResponse).message}
                className="whitespace-pre-wrap break-words"
              />
              <MessageFiles files={(message as ServiceRequestResponse).service_request_response_files || []} />
            </div>
          )}
          
          <div className={`text-xs mt-2 ${
            isContractorMessage ? 'text-blue-100' : 'text-gray-500'
          }`}>
            {formatDateTime(message.created_at)}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
