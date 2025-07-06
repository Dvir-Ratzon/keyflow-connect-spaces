
import React from 'react';
import { MessageCircle } from 'lucide-react';
import ChatMessage from './ChatMessage';
import { ServiceRequestResponse, ServiceRequestData } from '@/types/serviceRequests';

interface ChatMessagesProps {
  originalRequest: ServiceRequestData | null;
  responses: ServiceRequestResponse[];
  isLoading: boolean;
  formatDateTime: (dateString: string) => string;
  getAuthorName: (response: ServiceRequestResponse) => string;
  isContractorResponse: (response: ServiceRequestResponse) => boolean;
  emptyStateTitle?: string;
  emptyStateDescription?: string;
  visibleResponsesOnly?: boolean;
}

const ChatMessages = ({
  originalRequest,
  responses,
  isLoading,
  formatDateTime,
  getAuthorName,
  isContractorResponse,
  emptyStateTitle = "עדיין אין הודעות",
  emptyStateDescription = "התחל שיחה על בקשת השירות",
  visibleResponsesOnly = false
}: ChatMessagesProps) => {
  const displayResponses = visibleResponsesOnly 
    ? responses.filter(r => r.is_tenant_visible)
    : responses;

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <>
      {originalRequest && (
        <ChatMessage
          message={originalRequest}
          isContractorMessage={false}
          authorName={originalRequest.profiles?.full_name || 'דייר'}
          isOriginalRequest={true}
          formatDateTime={formatDateTime}
        />
      )}

      {displayResponses.length === 0 && originalRequest ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-medium text-gray-700 mb-2">{emptyStateTitle}</h4>
          <p className="text-gray-500">{emptyStateDescription}</p>
        </div>
      ) : (
        displayResponses.map((response) => (
          <ChatMessage
            key={response.id}
            message={response}
            isContractorMessage={isContractorResponse(response)}
            authorName={getAuthorName(response)}
            formatDateTime={formatDateTime}
          />
        ))
      )}

      {!originalRequest && displayResponses.length === 0 && (
        <div className="text-center py-12">
          <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <MessageCircle className="w-8 h-8 text-gray-400" />
          </div>
          <h4 className="text-lg font-medium text-gray-700 mb-2">{emptyStateTitle}</h4>
          <p className="text-gray-500">{emptyStateDescription}</p>
        </div>
      )}
    </>
  );
};

export default ChatMessages;
