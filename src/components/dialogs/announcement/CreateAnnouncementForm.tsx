
import React from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import FileUploadSection from './FileUploadSection';

interface CreateAnnouncementFormProps {
  formData: {
    title: string;
    content: string;
  };
  onUpdate: (data: { title: string; content: string }) => void;
  attachments: File[];
  onAttachmentsChange: (files: File[]) => void;
  uploadProgress?: number;
  isUploading?: boolean;
}

const CreateAnnouncementForm: React.FC<CreateAnnouncementFormProps> = ({
  formData,
  onUpdate,
  attachments,
  onAttachmentsChange,
  uploadProgress = 0,
  isUploading = false
}) => {
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdate({ ...formData, title: e.target.value });
  };

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    onUpdate({ ...formData, content: e.target.value });
  };

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="title" className="text-sm font-medium text-gray-700">
          כותרת ההודעה *
        </Label>
        <Input
          id="title"
          type="text"
          value={formData.title}
          onChange={handleTitleChange}
          placeholder="הזן כותרת להודעה..."
          className="text-right"
          required
          disabled={isUploading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="content" className="text-sm font-medium text-gray-700">
          תוכן ההודעה *
        </Label>
        <Textarea
          id="content"
          value={formData.content}
          onChange={handleContentChange}
          placeholder="הזן את תוכן ההודעה..."
          className="min-h-[120px] text-right resize-none"
          required
          disabled={isUploading}
        />
      </div>

      <FileUploadSection
        attachments={attachments}
        onAttachmentsChange={onAttachmentsChange}
        uploadProgress={uploadProgress}
        isUploading={isUploading}
      />
    </div>
  );
};

export default CreateAnnouncementForm;
