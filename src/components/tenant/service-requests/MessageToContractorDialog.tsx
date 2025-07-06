import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, Paperclip, X } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';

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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    
    // Validate file sizes (increased to 20MB)
    const oversizedFiles = newFiles.filter(file => file.size > 20 * 1024 * 1024);
    if (oversizedFiles.length > 0) {
      toast.error('גודל הקובץ לא יכול לעלות על 20MB');
      return;
    }
    
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (!profile?.id || !tenantProject?.id || !title.trim() || !description.trim()) {
      toast.error('נא למלא את כל השדות הנדרשים');
      return;
    }

    setIsSending(true);
    
    try {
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
          priority: 'medium', // Always set to medium - contractor can change later
          status: 'pending'
        })
        .select()
        .single();

      if (requestError) throw requestError;

      // Upload files if any
      if (files.length > 0) {
        for (let i = 0; i < files.length; i++) {
          const file = files[i];
          const fileExt = file.name.split('.').pop();
          const fileName = `${serviceRequest.id}_${Date.now()}_${i}.${fileExt}`;
          const filePath = `${serviceRequest.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('service-request-images')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          // Get public URL
          const { data: urlData } = supabase.storage
            .from('service-request-images')
            .getPublicUrl(filePath);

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

          if (fileRecordError) throw fileRecordError;

          // Keep first image URL for backward compatibility
          if (i === 0) {
            await supabase
              .from('service_requests')
              .update({ image_url: urlData.publicUrl })
              .eq('id', serviceRequest.id);
          }
        }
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
      console.error('Error creating service request:', error);
      toast.error('שגיאה בשליחת בקשת השירות');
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
            <Label htmlFor="file-upload">צרף קבצים (אופציונלי)</Label>
            <div className="space-y-2">
              <div className="flex items-center gap-2 mt-1">
                <input
                  id="file-upload"
                  type="file"
                  onChange={handleFileChange}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt,.rtf,.zip,.rar"
                  multiple
                />
                <label htmlFor="file-upload" className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <Paperclip className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">בחר קבצים</span>
                </label>
                <div className="text-xs text-gray-500">
                  תמיכה בתמונות, PDF, מסמכים, אקסל וקבצים דחוסים (עד 20MB)
                </div>
              </div>
              
              {files.length > 0 && (
                <div className="space-y-1">
                  {files.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded-lg">
                      <span className="text-xs text-blue-700 truncate flex-1">{file.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(index)}
                        className="text-red-500 hover:text-red-700 p-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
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
