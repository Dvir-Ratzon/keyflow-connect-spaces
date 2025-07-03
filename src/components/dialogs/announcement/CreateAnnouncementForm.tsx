import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { X } from 'lucide-react';

interface CreateAnnouncementFormProps {
  formData: {
    title: string;
    content: string;
  };
  onUpdate: (data: { title: string; content: string }) => void;
}

const CreateAnnouncementForm = ({ formData, onUpdate }: CreateAnnouncementFormProps) => {
  const [attachments, setAttachments] = useState<File[]>([]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...formData, title: e.target.value });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...formData, content: e.target.value });
  };

  const handleFilesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const filesArray = Array.from(e.target.files);
      setAttachments(prev => [...prev, ...filesArray]);
      // אפשר להוסיף כאן קריאה ל-onUpdate אם רוצים לשמור קבצים בטופס הראשי
    }
  };

  const handleRemoveFile = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <>
      <div className="space-y-2">
        <Label htmlFor="title">כותרת ההודעה</Label>
        <Input
          id="title"
          value={formData.title}
          onChange={handleTitleChange}
          placeholder="הזן כותרת..."
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content">תוכן ההודעה</Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={handleContentChange}
          placeholder="הזן את תוכן ההודעה..."
          className="min-h-[100px]"
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="attachments">העלאת קבצים (מסמכים או תמונות)</Label>
        <label htmlFor="attachments" className="block cursor-pointer w-full">
          <div className="flex items-center justify-center w-full h-12 bg-blue-50 hover:bg-blue-100 text-blue-700 border-2 border-dashed border-blue-300 rounded-lg transition-colors font-bold text-base cursor-pointer">
            בחר קבצים
          </div>
          <Input
            id="attachments"
            type="file"
            multiple
            accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/zip,application/vnd.rar,application/x-7z-compressed,application/x-rar-compressed,application/x-zip-compressed"
            className="hidden"
            onChange={handleFilesChange}
          />
        </label>
        {attachments.length > 0 && (
          <ul className="mt-2 space-y-2">
            {attachments.map((file, idx) => (
              <li key={idx} className="flex items-center justify-between bg-gray-100 rounded px-3 py-2 text-sm">
                <span className="truncate max-w-xs" title={file.name}>{file.name}</span>
                <button type="button" onClick={() => handleRemoveFile(idx)} className="ml-2 text-red-500 hover:text-red-700">
                  <X className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
};

export default CreateAnnouncementForm;
