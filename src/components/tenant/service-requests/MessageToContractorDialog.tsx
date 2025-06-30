
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Send, Paperclip } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';

interface MessageToContractorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const MessageToContractorDialog = ({ open, onOpenChange }: MessageToContractorDialogProps) => {
  const [message, setMessage] = useState('');
  const [subject, setSubject] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isSending, setIsSending] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleSend = async () => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      onOpenChange(false);
      setMessage('');
      setSubject('');
      setFile(null);
      toast.success('ההודעה נשלחה לקבלן!', { description: 'הקבלן יקבל את הודעתך בקרוב.' });
    }, 1200);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-w-lg rounded-xl bg-white" hideDefaultCloseButton={true}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-700">
            <Send className="w-5 h-5 text-blue-600" />
            שליחת הודעה לקבלן
          </DialogTitle>
          <p className="text-gray-500 text-sm mt-1">כאן תוכל לשלוח הודעה ישירות לקבלן ולצרף קובץ או מסמך במידת הצורך.</p>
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
            />
          </div>
          <div>
            <Label htmlFor="file-upload">צרף קובץ או מסמך (אופציונלי)</Label>
            <div className="flex items-center gap-2 mt-1">
              <input
                id="file-upload"
                type="file"
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
              />
              <label htmlFor="file-upload" className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                <Paperclip className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-700">בחר קובץ</span>
              </label>
              {file && <span className="text-xs text-blue-700">{file.name}</span>}
            </div>
          </div>
        </div>
        <DialogFooter className="mt-4">
          <Button onClick={handleSend} disabled={isSending || (!message.trim() && !file)} className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px] flex items-center justify-center gap-2">
            {isSending ? <Spinner className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isSending ? 'שולח...' : 'שלח הודעה'}
          </Button>
          <DialogClose asChild>
            <Button variant="outline">ביטול</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default MessageToContractorDialog;
