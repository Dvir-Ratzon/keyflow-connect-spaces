import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface CreateAnnouncementFormProps {
  formData: {
    title: string;
    content: string;
  };
  onUpdate: (data: { title: string; content: string }) => void;
}

const CreateAnnouncementForm = ({ formData, onUpdate }: CreateAnnouncementFormProps) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...formData, title: e.target.value });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...formData, content: e.target.value });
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
        <Input
          id="attachments"
          type="file"
          multiple
          accept="image/*,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/zip,application/vnd.rar,application/x-7z-compressed,application/x-rar-compressed,application/x-zip-compressed"
        />
      </div>
    </>
  );
};

export default CreateAnnouncementForm;
