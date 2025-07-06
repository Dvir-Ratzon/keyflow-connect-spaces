
import React, { useState, useEffect, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Send, User, Clock } from 'lucide-react';
import { useServiceRequestResponses, useAddServiceRequestResponse, ServiceRequestResponse } from '@/hooks/useServiceRequestResponses';
import { toast } from 'sonner';

interface ServiceRequestResponsesModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  serviceRequestId: string;
  serviceRequestTitle: string;
}

const ServiceRequestResponsesModal = ({
  open,
  onOpenChange,
  serviceRequestId,
  serviceRequestTitle
}: ServiceRequestResponsesModalProps) => {
  const [newMessage, setNewMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { data: responses = [], isLoading, refetch } = useServiceRequestResponses(serviceRequestId);
  const addResponseMutation = useAddServiceRequestResponse();

  // Auto-scroll to bottom when responses change
  useEffect(() => {
    if (scrollRef.current && responses.length > 0) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [responses.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      toast.error('נא להקליד הודעה');
      return;
    }

    console.log('Submitting response:', {
      serviceRequestId,
      message: newMessage.trim(),
      isInternal,
      isTenantVisible: !isInternal
    });

    setIsSubmitting(true);
    try {
      await addResponseMutation.mutateAsync({
        serviceRequestId,
        message: newMessage.trim(),
        isInternal,
        isTenantVisible: !isInternal
      });
      
      setNewMessage('');
      setIsInternal(false);
      toast.success('התגובה נוספה בהצלחה');
      
      // Refresh the responses list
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
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getResponseAuthor = (response: ServiceRequestResponse) => {
    if (response.profiles?.role === 'contractor') {
      return 'קבלן';
    } else if (response.profiles?.role === 'tenant') {
      return 'דייר';
    }
    return response.profiles?.full_name || 'משתמש';
  };

  const isContractorResponse = (response: ServiceRequestResponse) => {
    return response.profiles?.role === 'contractor';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[85vh] flex flex-col" dir="rtl" hideDefaultCloseButton>
        <DialogHeader className="flex-shrink-0 pb-4 border-b">
          <DialogTitle className="text-xl font-bold">
            תגובות לבקשת שירות: {serviceRequestTitle}
          </DialogTitle>
        </DialogHeader>

        {/* Messages Container */}
        <div className="flex-1 flex flex-col min-h-0">
          <div 
            ref={scrollRef}
            className="flex-1 overflow-y-auto p-4 space-y-4"
          >
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : responses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>עדיין אין תגובות לבקשה זו</p>
                <p className="text-sm">התחל דיון עם הדייר על ידי הוספת תגובה</p>
              </div>
            ) : (
              responses.map((response, index) => (
                <div key={response.id}>
                  <div className={`flex gap-3 ${isContractorResponse(response) ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[70%] ${isContractorResponse(response) ? 'order-1' : 'order-2'}`}>
                      <div className={`rounded-lg p-3 ${
                        isContractorResponse(response) 
                          ? 'bg-blue-600 text-white' 
                          : 'bg-gray-100 text-gray-900'
                      }`}>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-sm">
                            {getResponseAuthor(response)}
                          </span>
                          {response.is_internal && (
                            <Badge variant="secondary" className="text-xs">
                              פנימי
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm whitespace-pre-wrap">{response.message}</p>
                        <div className={`flex items-center gap-1 mt-2 text-xs ${
                          isContractorResponse(response) ? 'text-blue-100' : 'text-gray-500'
                        }`}>
                          <Clock className="h-3 w-3" />
                          <span>{formatDateTime(response.created_at)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {index < responses.length - 1 && <Separator className="my-4" />}
                </div>
              ))
            )}
          </div>
        </div>

        {/* Response Form - Fixed at bottom */}
        <div className="flex-shrink-0 border-t pt-4">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">תגובה חדשה:</label>
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="הקלד את תגובתך כאן..."
                className="min-h-20 resize-none"
                disabled={isSubmitting}
                dir="rtl"
              />
            </div>

            <div className="flex items-center space-x-2 space-x-reverse">
              <Checkbox
                id="internal"
                checked={isInternal}
                onCheckedChange={(checked) => setIsInternal(checked === true)}
                disabled={isSubmitting}
              />
              <label htmlFor="internal" className="text-sm text-gray-600 cursor-pointer">
                תגובה פנימית (לא תהיה נראית לדייר)
              </label>
            </div>

            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                סגור
              </Button>
              <Button
                type="submit"
                disabled={!newMessage.trim() || isSubmitting}
                className="bg-blue-600 hover:bg-blue-700"
              >
                <Send className="h-4 w-4 ml-2" />
                {isSubmitting ? 'שולח...' : 'שלח תגובה'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ServiceRequestResponsesModal;
