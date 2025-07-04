
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip, X, FileText } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { useTenantMessages } from '@/hooks/useTenantMessages';

interface MessageToContractorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MessageToContractorDialog = ({ open, onOpenChange }: MessageToContractorDialogProps) => {
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const { 
    attachments, 
    addAttachment, 
    removeAttachment, 
    clearAttachments,
    sendMessage,
    isSending 
  } = useTenantMessages();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (file.size <= 10 * 1024 * 1024) { // 10MB limit
        addAttachment(file);
      } else {
        // You could add a toast error here for files too large
      }
    });
    // Reset input value to allow selecting the same file again
    e.target.value = '';
  };

  const handleSend = async () => {
    if (!message.trim() && attachments.length === 0) return;

    await sendMessage.mutateAsync({
      subject,
      message,
      attachments
    });

    // Reset form
    setMessage('');
    setSubject('');
    onOpenChange(false);
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleClose = () => {
    if (!isSending) {
      setMessage('');
      setSubject('');
      clearAttachments();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent dir="rtl" className="max-w-lg rounded-xl bg-white" hideDefaultCloseButton={true}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-700">
            <Send className="w-5 h-5 text-blue-600" />
            שליחת הודעה לקבלן
          </DialogTitle>
          <p className="text-gray-500 text-sm mt-1">כאן תוכל לשלוח הודעה ישירות לקבלן ולצרף קבצים או מסמכים במידת הצורך.</p>
        </DialogHeader>
        
        <div className="space-y-4 mt-2">
          <div>
            <Label htmlFor="subject">נושא ההודעה</Label>
            <Input
              id="subject"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="נושא ההודעה (אופציונלי)"
              className="text-right"
              dir="rtl"
              disabled={isSending}
            />
          </div>
          
          <div>
            <Label htmlFor="message">תוכן ההודעה</Label>
            <Textarea
              id="message"
              placeholder="כתוב כאן את ההודעה שלך..."
              value={message}
              onChange={e => setMessage(e.target.value)}
              className="text-right min-h-[120px] resize-y"
              rows={6}
              disabled={isSending}
            />
          </div>
          
          <div>
            <Label htmlFor="file-upload">צרף קבצים (אופציונלי)</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                id="file-upload"
                type="file"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
                multiple
                disabled={isSending}
              />
              <label htmlFor="file-upload" className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors disabled:cursor-not-allowed disabled:opacity-50">
                <Paperclip className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">בחר קבצים</span>
              </label>
              {attachments.length > 0 && (
                <span className="text-xs text-blue-700">{attachments.length} קבצים נבחרו</span>
              )}
            </div>
            
            {/* Display selected files */}
            {attachments.length > 0 && (
              <div className="mt-2 space-y-2 max-h-32 overflow-y-auto">
                {attachments.map((attachment) => (
                  <div key={attachment.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg text-sm">
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <FileText className="w-4 h-4 text-gray-500 flex-shrink-0" />
                      <span className="truncate">{attachment.file.name}</span>
                      <span className="text-xs text-gray-500 flex-shrink-0">
                        ({formatFileSize(attachment.file.size)})
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeAttachment(attachment.id)}
                      className="h-6 w-6 p-0 hover:bg-red-100"
                      disabled={isSending}
                    >
                      <X className="w-3 h-3 text-red-500" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        
        <DialogFooter className="mt-4">
          <Button 
            onClick={handleSend} 
            disabled={isSending || (!message.trim() && attachments.length === 0)} 
            className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px] flex items-center justify-center gap-2"
          >
            {isSending ? <Spinner className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isSending ? 'שולח...' : 'שלח הודעה'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline" disabled={isSending}>ביטול</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MessageToContractorDialog;
