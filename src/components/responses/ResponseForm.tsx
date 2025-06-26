
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Send } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useAddServiceRequestResponse } from '@/hooks/useServiceRequestResponses';
import { useLogActivity } from '@/hooks/useActivityLog';

interface ResponseFormProps {
  serviceRequestId: string;
  onResponseAdded?: () => void;
}

const ResponseForm = ({ serviceRequestId, onResponseAdded }: ResponseFormProps) => {
  const { profile } = useAuth();
  const [message, setMessage] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [isTenantVisible, setIsTenantVisible] = useState(true);
  
  const addResponse = useAddServiceRequestResponse();
  const logActivity = useLogActivity();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!message.trim()) {
      return;
    }

    try {
      await addResponse.mutateAsync({
        serviceRequestId,
        message: message.trim(),
        isInternal,
        isTenantVisible,
      });

      // Log the activity manually (in addition to the trigger)
      logActivity.mutate({
        action: 'response_submitted',
        entityType: 'service_request_response',
        entityId: serviceRequestId,
        details: {
          message_length: message.trim().length,
          is_internal: isInternal,
          is_tenant_visible: isTenantVisible,
        },
      });
      
      setMessage('');
      setIsInternal(false);
      setIsTenantVisible(true);
      onResponseAdded?.();
    } catch (error) {
      console.error('Error submitting response:', error);
    }
  };

  const handleInternalChange = (checked: boolean | 'indeterminate') => {
    setIsInternal(checked === true);
  };

  const handleTenantVisibleChange = (checked: boolean | 'indeterminate') => {
    setIsTenantVisible(checked === true);
  };

  const isContractor = profile?.role === 'contractor';

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-right">הוסף תגובה</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="כתוב את התגובה שלך כאן..."
              className="min-h-[100px] text-right"
              required
              dir="rtl"
            />
          </div>

          {isContractor && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id="internal"
                  checked={isInternal}
                  onCheckedChange={handleInternalChange}
                />
                <Label htmlFor="internal" className="text-sm">
                  הערה פנימית (רק לקבלן)
                </Label>
              </div>

              <div className="flex items-center space-x-2 space-x-reverse">
                <Checkbox
                  id="tenantVisible"
                  checked={isTenantVisible}
                  onCheckedChange={handleTenantVisibleChange}
                />
                <Label htmlFor="tenantVisible" className="text-sm">
                  גלוי לדייר
                </Label>
              </div>
            </div>
          )}

          <Button
            type="submit"
            disabled={!message.trim() || addResponse.isPending}
            className="w-full"
          >
            <Send className="w-4 h-4 ml-2" />
            {addResponse.isPending ? 'שולח...' : 'שלח תגובה'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default ResponseForm;
