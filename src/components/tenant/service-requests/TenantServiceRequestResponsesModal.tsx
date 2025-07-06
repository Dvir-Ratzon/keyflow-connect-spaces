
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { useServiceRequestData } from '@/hooks/useServiceRequestData';
import { useAddResponse } from '@/hooks/useAddResponse';
import { toast } from 'sonner';
import ChatHeader from '@/components/chat/ChatHeader';
import ChatMessages from '@/components/chat/ChatMessages';
import ChatInput from '@/components/chat/ChatInput';

interface TenantServiceRequestResponsesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceRequestId: string;
  serviceRequestTitle: string;
}

const TenantServiceRequestResponsesModal = ({
  open,
  onOpenChange,
  serviceRequestId,
  serviceRequestTitle
}: TenantServiceRequestResponsesModalProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data, isLoading, refetch } = useServiceRequestData(serviceRequestId);
  const addResponseMutation = useAddResponse();

  const responses = data?.responses || [];
  const originalRequest = data?.request;

  // Auto-scroll to bottom when responses change
  useEffect(() => {
    if (scrollRef.current && (originalRequest || responses.length > 0)) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [responses.length, originalRequest]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() && attachedFiles.length === 0) {
      toast.error('נא להקליד הודעה או לצרף קובץ');
      return;
    }

    setIsSubmitting(true);
    try {
      await addResponseMutation.mutateAsync({
        serviceRequestId,
        message: newMessage.trim() || 'קובץ מצורף',
        isInternal: false,
        isTenantVisible: true,
        files: attachedFiles
      });
      
      setNewMessage('');
      setAttachedFiles([]);
      toast.success('התגובה נוספה בהצלחה');
      refetch();
    } catch (error) {
      console.error('Error adding response:', error);
      toast.error('שגיאה בהוספת התגובה');
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('he-IL', {
      hour: '2-digit',
      minute: '2-digit',
      day: 'numeric',
      month: 'short'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl h-[90vh] flex flex-col p-0" dir="rtl" hideDefaultCloseButton>
        <ChatHeader
          title={serviceRequestTitle}
          subtitle="שיחה עם הקבלן"
          onClose={() => onOpenChange(false)}
        />

        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cg fill='%23f3f4f6' fill-opacity='0.3'%3E%3Cpolygon points='0,0 0,10 10,10'/%3E%3C/g%3E%3C/svg%3E")`
          }}
        >
          <ChatMessages
            originalRequest={originalRequest}
            responses={responses}
            isLoading={isLoading}
            formatDateTime={formatDateTime}
            getAuthorName={() => 'קבלן'}
            isContractorResponse={(response) => response.profiles?.role === 'contractor'}
            emptyStateTitle="הקבלן טרם הגיב"
            emptyStateDescription="המתן לתגובה מהקבלן או הוסף הודעה נוספת"
            visibleResponsesOnly={true}
          />
        </div>

        <ChatInput
          message={newMessage}
          onMessageChange={setNewMessage}
          attachedFiles={attachedFiles}
          onFilesChange={setAttachedFiles}
          onSubmit={handleSubmit}
          isSubmitting={isSubmitting}
        />
      </DialogContent>
    </Dialog>
  );
};

export default TenantServiceRequestResponsesModal;
