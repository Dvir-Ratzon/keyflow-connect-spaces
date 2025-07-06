import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import FileAttachment from '@/components/shared/FileAttachment';

interface MessageToContractorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestCreated?: () => void;
}

const MessageToContractorDialog = ({ open, onOpenChange, onRequestCreated }: MessageToContractorDialogProps) => {
  const { profile } = useAuth();
  const queryClient = useQueryClient();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('other');
  const [files, setFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);

  const { data: tenantProject, isLoading: projectLoading } = useQuery({
    queryKey: ['tenant-single-project', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return null;

      const { data, error } = await supabase
        .from('project_tenants')
        .select(`
          unit_number,
          joined_at,
          project:project_id (
            id,
            name,
            address,
            description,
            status,
            contractor_id
          )
        `)
        .eq('tenant_id', profile.id)
        .limit(1)
        .single();

      if (error) {
        console.error('Error fetching tenant project:', error);
        return null;
      }
      
      return data?.project ? {
        ...data.project,
        unit_number: data.unit_number,
        joined_at: data.joined_at
      } : null;
    },
    enabled: !!profile?.id,
  });

  const handleSend = async () => {
    if (!profile?.id || !tenantProject?.id || !title.trim() || !description.trim()) {
      toast.error('נא למלא את כל השדות הנדרשים');
      return;
    }

    setIsSending(true);
    
    try {
      console.log('Creating service request with files:', files.length);
      console.log('Files to upload:', files.map(f => ({ name: f.name, type: f.type, size: f.size })));
      
      // Create service request with automatic priority set to 'medium'
      const { data: serviceRequest, error: requestError } = await supabase
        .from('service_requests')
        .insert({
          tenant_id: profile.id,
          contractor_id: tenantProject.contractor_id,
          project_id: tenantProject.id,
          title: title.trim(),
          description: description.trim(),
          category,
          priority: 'medium',
          status: 'pending'
        })
        .select()
        .single();

      if (requestError) {
        console.error('Error creating service request:', requestError);
        throw new Error(`שגיאה ביצירת בקשת השירות: ${requestError.message}`);
      }

      console.log('Service request created successfully:', serviceRequest.id);

      // Upload files if any
      if (files.length > 0) {
        console.log('Starting file uploads...');
        
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          console.log(`Uploading file ${i + 1}/${files.length}:`, {
            name: file.name, 
            type: file.type, 
            size: file.size,
            sizeInMB: (file.size / 1024 / 1024).toFixed(2) + 'MB'
          });
          
          // Validate file type and size before upload
          const maxSizeBytes = 20 * 1024 * 1024; // 20MB
          if (file.size > maxSizeBytes) {
            throw new Error(`הקובץ ${file.name} גדול מדי (מעל 20MB)`);
          }

          const allowedTypes = [
            'image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp',
            'application/pdf', 'application/msword', 
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel', 
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'text/plain', 'text/rtf', 'application/rtf',
            'application/zip', 'application/x-rar-compressed', 'application/vnd.rar',
            'application/x-zip-compressed'
          ];

          if (!allowedTypes.includes(file.type)) {
            console.warn(`File type ${file.type} might not be supported, but attempting upload anyway`);
          }
          
          const fileExt = file.name.split('.').pop();
          const fileName = `${serviceRequest.id}_${Date.now()}_${i}.${fileExt}`;
          const filePath = `${serviceRequest.id}/${fileName}`;

          console.log('Uploading to storage path:', filePath);

          const { data: uploadData, error: uploadError } = await supabase.storage
            .from('service-request-images')
            .upload(filePath, file, {
              cacheControl: '3600',
              upsert: false
            });

          if (uploadError) {
            console.error('Upload error details:', {
              error: uploadError,
              fileName: file.name,
              fileType: file.type,
              fileSize: file.size,
              path: filePath
            });
            throw new Error(`שגיאה בהעלאת הקובץ ${file.name}: ${uploadError.message}`);
          }

          console.log('File uploaded successfully:', {
            fileName: fileName,
            uploadPath: uploadData?.path,
            fullPath: uploadData?.fullPath
          });

          // Get public URL
          const { data: urlData } = supabase.storage
            .from('service-request-images')
            .getPublicUrl(filePath);

          if (!urlData?.publicUrl) {
            throw new Error(`לא ניתן לקבל URL ציבורי עבור הקובץ ${file.name}`);
          }

          console.log('File public URL generated:', urlData.publicUrl);

          // Save file record in service_request_files table
          const { error: fileRecordError } = await supabase
            .from('service_request_files')
            .insert({
              service_request_id: serviceRequest.id,
              file_name: file.name,
              file_url: urlData.publicUrl,
              file_type: file.type,
              file_size: file.size
            });

          if (fileRecordError) {
            console.error('Error saving file record:', fileRecordError);
            throw new Error(`שגיאה בשמירת רשומת הקובץ ${file.name}: ${fileRecordError.message}`);
          }

          console.log('File record saved successfully for:', file.name);

          // Keep first image URL for backward compatibility
          if (i === 0 && file.type.startsWith('image/')) {
            const { error: updateError } = await supabase
              .from('service_requests')
              .update({ image_url: urlData.publicUrl })
              .eq('id', serviceRequest.id);

            if (updateError) {
              console.warn('Could not update image_url:', updateError);
            }
          }
        }
        
        console.log('All files uploaded and processed successfully');
      }

      toast.success('בקשת השירות נשלחה בהצלחה!');
      
      // Invalidate and refetch service requests to update the list immediately
      await queryClient.invalidateQueries({ queryKey: ["tenant-service-requests"] });
      
      // Reset form
      setTitle('');
      setDescription('');
      setCategory('other');
      setFiles([]);
      
      onOpenChange(false);
      onRequestCreated?.();
      
    } catch (error) {
      console.error('Error in handleSend:', error);
      const errorMessage = error instanceof Error ? error.message : 'שגיאה בשליחת בקשת השירות';
      toast.error(errorMessage);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent dir="rtl" className="max-w-lg rounded-xl bg-white" hideDefaultCloseButton={true}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-blue-700" dir="rtl">
            יצירת בקשת שירות חדשה
            <Send className="w-5 h-5 text-blue-600" />
          </DialogTitle>
          <p className="text-gray-500 text-sm mt-1 text-right" dir="rtl">צור בקשת שירות חדשה עם אפשרות לצרף קבצים</p>
        </DialogHeader>
        
        <div className="space-y-4 mt-2">
          <div>
            <Label htmlFor="title">כותרת הבקשה</Label>
            <Input
              id="title"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="תיאור קצר של הבעיה"
              className="text-right"
              dir="rtl"
            />
          </div>

          <div>
            <Label htmlFor="category">קטגוריה</Label>
            <Select value={category} onValueChange={setCategory} dir="rtl">
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue className="text-right" dir="rtl" />
              </SelectTrigger>
              <SelectContent className="text-right" dir="rtl">
                <SelectItem value="electricity" className="text-right" dir="rtl">חשמל</SelectItem>
                <SelectItem value="plumbing" className="text-right" dir="rtl">אינסטלציה</SelectItem>
                <SelectItem value="windows" className="text-right" dir="rtl">חלונות</SelectItem>
                <SelectItem value="doors" className="text-right" dir="rtl">דלתות</SelectItem>
                <SelectItem value="painting" className="text-right" dir="rtl">צביעה</SelectItem>
                <SelectItem value="other" className="text-right" dir="rtl">אחר</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">תיאור מפורט</Label>
            <Textarea
              id="description"
              placeholder="תאר את הבעיה בפירוט..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="text-right min-h-[120px] resize-y"
              rows={6}
            />
          </div>

          <div>
            <Label>צרף קבצים (אופציונלי)</Label>
            <div className="mt-2">
              <FileAttachment
                files={files}
                onFilesChange={setFiles}
                disabled={isSending}
                maxFiles={5}
                maxFileSize={20}
              />
            </div>
            <div className="text-xs text-gray-500 mt-1">
              תמיכה בתמונות, PDF, מסמכי Word/Excel, קבצים דחוסים ועוד (עד 20MB לקובץ)
            </div>
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button 
            onClick={handleSend} 
            disabled={isSending || !title.trim() || !description.trim() || projectLoading || !tenantProject} 
            className="bg-blue-600 hover:bg-blue-700 text-white min-w-[120px] flex items-center justify-center gap-2"
          >
            {isSending ? <Spinner className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            {isSending ? 'שולח...' : 'שלח בקשה'}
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
