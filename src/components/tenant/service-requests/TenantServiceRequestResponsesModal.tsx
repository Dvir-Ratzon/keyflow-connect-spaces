
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Send, MessageCircle } from 'lucide-react';
import { useServiceRequestResponses, useAddServiceRequestResponse } from '@/hooks/useServiceRequestResponses';
import { toast } from 'sonner';
import FileAttachment from '@/components/shared/FileAttachment';
import MessageFiles from '@/components/shared/MessageFiles';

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

  const { data, isLoading, refetch } = useServiceRequestResponses(serviceRequestId);
  const addResponseMutation = useAddServiceRequestResponse();

  const responses = data?.responses || [];
  const originalRequest = data?.request;

  // Filter visible responses for tenants
  const visibleResponses = responses.filter(r => r.is_tenant_visible);

  // Auto-scroll to bottom when responses change
  useEffect(() => {
    if (scrollRef.current && (originalRequest || visibleResponses.length > 0)) {
      setTimeout(() => {
        scrollRef.current?.scrollTo({
          top: scrollRef.current.scrollHeight,
          behavior: 'smooth'
        });
      }, 100);
    }
  }, [visibleResponses.length, originalRequest]);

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
        {/* Chat Header */}
        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-4 rounded-t-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-lg truncate">{serviceRequestTitle}</h3>
              <p className="text-blue-100 text-sm">שיחה עם הקבלן</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="text-white hover:bg-white/20 h-8 w-8 p-0"
            >
              ×
            </Button>
          </div>
        </div>

        {/* Chat Messages Area */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto bg-gray-50 p-4 space-y-3"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='20' height='20' viewBox='0 0 20 20'%3E%3Cg fill='%23f3f4f6' fill-opacity='0.3'%3E%3Cpolygon points='0,0 0,10 10,10'/%3E%3C/g%3E%3C/svg%3E")`
          }}
        >
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : (
            <>
              {/* Original Service Request Message */}
              {originalRequest && (
                <div className="flex justify-end animate-fade-in">
                  <div className="max-w-[75%] order-1">
                    <div className="rounded-2xl px-4 py-3 shadow-sm bg-blue-600 text-white rounded-tl-md">
                      <div className="mb-2">
                        <div className="font-semibold text-sm">{originalRequest.title}</div>
                        <Badge variant="secondary" className="text-xs mt-1">
                          בקשת שירות מקורית
                        </Badge>
                      </div>
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {originalRequest.description}
                      </p>
                      
                      {/* Original Request Files */}
                      {originalRequest.service_request_files && originalRequest.service_request_files.length > 0 && (
                        <MessageFiles files={originalRequest.service_request_files.map(file => ({
                          ...file,
                          response_id: '' // Not needed for display
                        }))} />
                      )}
                      
                      <div className="text-xs mt-2 text-blue-100">
                        {formatDateTime(originalRequest.created_at)}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Response Messages */}
              {visibleResponses.length === 0 && originalRequest ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-700 mb-2">הקבלן טרם הגיב</h4>
                  <p className="text-gray-500">המתן לתגובה מהקבלן או הוסף הודעה נוספת</p>
                </div>
              ) : (
                visibleResponses.map((response) => {
                  const isContractorResponse = response.profiles?.role === 'contractor';
                  return (
                    <div
                      key={response.id}
                      className={`flex ${isContractorResponse ? 'justify-start' : 'justify-end'} animate-fade-in`}
                    >
                      <div className={`max-w-[75%] ${isContractorResponse ? 'order-2' : 'order-1'}`}>
                        <div className={`rounded-2xl px-4 py-3 shadow-sm ${
                          isContractorResponse 
                            ? 'bg-white text-gray-800 rounded-tr-md' 
                            : 'bg-blue-600 text-white rounded-tl-md'
                        }`}>
                          {response.is_internal && (
                            <Badge variant="secondary" className="text-xs mb-2">
                              פנימי
                            </Badge>
                          )}
                          <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                            {response.message}
                          </p>
                          
                          {/* Attached Files */}
                          <MessageFiles files={response.service_request_response_files || []} />
                          
                          <div className={`text-xs mt-2 ${
                            isContractorResponse ? 'text-gray-500' : 'text-blue-100'
                          }`}>
                            {formatDateTime(response.created_at)}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {!originalRequest && visibleResponses.length === 0 && (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MessageCircle className="w-8 h-8 text-gray-400" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-700 mb-2">עדיין אין הודעות</h4>
                  <p className="text-gray-500">התחל שיחה עם הקבלן על בקשת השירות</p>
                </div>
              )}
            </>
          )}
        </div>

        {/* Message Input */}
        <div className="bg-white border-t p-4">
          <form onSubmit={handleSubmit} className="space-y-3">
            {/* File Attachment */}
            <FileAttachment
              files={attachedFiles}
              onFilesChange={setAttachedFiles}
              disabled={isSubmitting}
            />
            
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="הקלד הודעה..."
                  className="rounded-full border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none min-h-[44px] py-3"
                  disabled={isSubmitting}
                  dir="rtl"
                />
              </div>
              <Button
                type="submit"
                disabled={(!newMessage.trim() && attachedFiles.length === 0) || isSubmitting}
                className="bg-blue-600 hover:bg-blue-700 rounded-full h-11 w-11 p-0 flex-shrink-0"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TenantServiceRequestResponsesModal;
