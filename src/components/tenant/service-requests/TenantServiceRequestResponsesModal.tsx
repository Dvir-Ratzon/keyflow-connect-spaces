
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Send, User, Clock } from 'lucide-react';
import { useServiceRequestResponses, useAddServiceRequestResponse, ServiceRequestResponse } from '@/hooks/useServiceRequestResponses';
import { toast } from 'sonner';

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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: allResponses = [], isLoading } = useServiceRequestResponses(serviceRequestId);
  const addResponseMutation = useAddServiceRequestResponse();

  // Filter only responses visible to tenant
  const responses = allResponses.filter(r => r.is_tenant_visible);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim()) {
      toast.error('נא להקליד הודעה');
      return;
    }

    setIsSubmitting(true);
    try {
      await addResponseMutation.mutateAsync({
        serviceRequestId,
        message: newMessage.trim(),
        isInternal: false,
        isTenantVisible: true
      });
      
      setNewMessage('');
      toast.success('התגובה נוספה בהצלחה');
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
      return 'אתה';
    }
    return response.profiles?.full_name || 'משתמש';
  };

  const isContractorResponse = (response: ServiceRequestResponse) => {
    return response.profiles?.role === 'contractor';
  };

  const isTenantResponse = (response: ServiceRequestResponse) => {
    return response.profiles?.role === 'tenant';
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            דיון על בקשת שירות: {serviceRequestTitle}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 flex flex-col gap-4">
          {/* Responses List */}
          <ScrollArea className="flex-1 max-h-96 border rounded-lg p-4">
            {isLoading ? (
              <div className="flex justify-center py-8">
                <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : responses.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>עדיין אין תגובות לבקשה זו</p>
                <p className="text-sm">הקבלן עדיין לא הגיב לבקשה שלך</p>
              </div>
            ) : (
              <div className="space-y-4">
                {responses.map((response, index) => (
                  <div key={response.id}>
                    <div className={`flex gap-3 ${isTenantResponse(response) ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] ${isTenantResponse(response) ? 'order-1' : 'order-2'}`}>
                        <div className={`rounded-lg p-3 ${
                          isTenantResponse(response) 
                            ? 'bg-green-600 text-white' 
                            : 'bg-blue-100 text-blue-900'
                        }`}>
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-medium text-sm">
                              {getResponseAuthor(response)}
                            </span>
                            {isContractorResponse(response) && (
                              <Badge variant="secondary" className="text-xs bg-blue-200 text-blue-800">
                                קבלן
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm whitespace-pre-wrap">{response.message}</p>
                          <div className={`flex items-center gap-1 mt-2 text-xs ${
                            isTenantResponse(response) ? 'text-green-100' : 'text-blue-600'
                          }`}>
                            <Clock className="h-3 w-3" />
                            <span>{formatDateTime(response.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    {index < responses.length - 1 && <Separator className="my-4" />}
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Response Form */}
          <form onSubmit={handleSubmit} className="space-y-4 border-t pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">התגובה שלך:</label>
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="הקלד את תגובתך לקבלן כאן..."
                className="min-h-20 resize-none"
                disabled={isSubmitting}
              />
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
                className="bg-green-600 hover:bg-green-700"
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

export default TenantServiceRequestResponsesModal;
