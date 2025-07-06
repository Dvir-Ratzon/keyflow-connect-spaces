
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Send, Lock } from 'lucide-react';
import FileAttachment from '@/components/shared/FileAttachment';

interface ChatInputProps {
  message: string;
  onMessageChange: (message: string) => void;
  attachedFiles: File[];
  onFilesChange: (files: File[]) => void;
  onSubmit: (e: React.FormEvent) => void;
  isSubmitting: boolean;
  showInternalOption?: boolean;
  isInternal?: boolean;
  onInternalChange?: (checked: boolean) => void;
}

const ChatInput = ({
  message,
  onMessageChange,
  attachedFiles,
  onFilesChange,
  onSubmit,
  isSubmitting,
  showInternalOption = false,
  isInternal = false,
  onInternalChange
}: ChatInputProps) => {
  return (
    <div className="bg-white border-t p-4">
      <form onSubmit={onSubmit} className="space-y-3">
        {showInternalOption && onInternalChange && (
          <div className="flex items-center gap-3 px-1">
            <Checkbox
              id="internal"
              checked={isInternal}
              onCheckedChange={(checked) => onInternalChange(checked === true)}
              disabled={isSubmitting}
              className="rounded-md"
            />
            <label htmlFor="internal" className="text-sm text-gray-600 cursor-pointer flex items-center gap-1">
              <Lock className="w-3 h-3" />
              הודעה פנימית (לא תוצג לדייר)
            </label>
          </div>
        )}

        <FileAttachment
          files={attachedFiles}
          onFilesChange={onFilesChange}
          disabled={isSubmitting}
        />
        
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <Input
              value={message}
              onChange={(e) => onMessageChange(e.target.value)}
              placeholder="הקלד הודעה..."
              className="rounded-full border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-none min-h-[44px] py-3"
              disabled={isSubmitting}
              dir="rtl"
            />
          </div>
          <Button
            type="submit"
            disabled={(!message.trim() && attachedFiles.length === 0) || isSubmitting}
            className={`rounded-full h-11 w-11 p-0 flex-shrink-0 ${
              isInternal 
                ? 'bg-orange-600 hover:bg-orange-700' 
                : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ChatInput;
