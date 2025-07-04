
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
import { useQuery } from '@tanstack/react-query';

interface MessageToContractorDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRequestCreated?: () => void;
}

const MessageToContractorDialog = ({ open, onOpenChange, onRequestCreated }: MessageToContractorDialogProps) => {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('other');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [isSending, setIsSending] = useState(false);

  // Get tenant's projects
  const { data: tenantProjects = [], isLoading: projectsLoading } = useQuery({
    queryKey: ['tenant-projects', profile?.id],
    queryFn: async () => {
      if (!profile?.id) return [];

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
        .eq('tenant_id', profile.id);

      if (error) throw error;
      return data?.map((pt: any) => ({
        ...pt.project,
        unit_number: pt.unit_number,
        joined_at: pt.joined_at
      })).filter(Boolean) || [];
    },
    enabled: !!profile?.id,
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newFiles = Array.from(e.target.files || []);
    setFiles(prev => [...prev, ...newFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSend = async () => {
    if (!profile?.id || !selectedProjectId || !title.trim() || !description.trim()) {
      toast.error('נא למלא את כל השדות הנדרשים');
      return;
    }

    setIsSending(true);
    
    try {
      // Get contractor ID from selected project
      const selectedProject = tenantProjects.find(p => p.id === selectedProjectId);
      if (!selectedProject?.contractor_id) {
        throw new Error('לא ניתן למצוא את הקבלן עבור הפרויקט הנבחר');
      }

      // Create service request
      const { data: serviceRequest, error: requestError } = await supabase
        .from('service_requests')
        .insert({
          tenant_id: profile.id,
          contractor_id: selectedProject.contractor_id,
          project_id: selectedProjectId,
          title: title.trim(),
          description: description.trim(),
          category,
          priority,
          status: 'pending'
        })
        .select()
        .single();

      if (requestError) throw requestError;

      // Upload files if any
      if (files.length > 0) {
        const uploadPromises = files.map(async (file, index) => {
          const fileExt = file.name.split('.').pop();
          const fileName = `${serviceRequest.id}_${index}.${fileExt}`;
          const filePath = `${serviceRequest.id}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('service-request-images')
            .upload(filePath, file);

          if (uploadError) throw uploadError;

          // Get public URL
          const { data: urlData } = supabase.storage
            .from('service-request-images')
            .getPublicUrl(filePath);

          return urlData.publicUrl;
        });

        const uploadedUrls = await Promise.all(uploadPromises);

        // Update service request with first image URL (for backward compatibility)
        if (uploadedUrls[0]) {
          await supabase
            .from('service_requests')
            .update({ image_url: uploadedUrls[0] })
            .eq('id', serviceRequest.id);
        }
      }

      toast.success('בקשת השירות נשלחה בהצלחה!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setCategory('other');
      setPriority('medium');
      setSelectedProjectId('');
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
          <DialogTitle className="flex items-center gap-2 text-blue-700">
            <Send className="w-5 h-5 text-blue-600" />
            יצירת בקשת שירות חדשה
          </DialogTitle>
          <p className="text-gray-500 text-sm mt-1">צור בקשת שירות חדשה עם אפשרות לצרף קבצים</p>
        </DialogHeader>
        
        <div className="space-y-4 mt-2">
          <div>
            <Label htmlFor="project">פרויקט</Label>
            <Select value={selectedProjectId} onValueChange={setSelectedProjectId} disabled={projectsLoading}>
              <SelectTrigger className="text-right">
                <SelectValue placeholder={projectsLoading ? "טוען פרויקטים..." : "בחר פרויקט"} />
              </SelectTrigger>
              <SelectContent>
                {tenantProjects.map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="text-right">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="electricity">חשמל</SelectItem>
                <SelectItem value="plumbing">אינסטלציה</SelectItem>
                <SelectItem value="hvac">מיזוג אוויר</SelectItem>
                <SelectItem value="gas">גז</SelectItem>
                <SelectItem value="dampness">רטיבות</SelectItem>
                <SelectItem value="windows">חלונות</SelectItem>
                <SelectItem value="doors">דלתות</SelectItem>
                <SelectItem value="cleaning">ניקיון</SelectItem>
                <SelectItem value="painting">צביעה</SelectItem>
                <SelectItem value="other">אחר</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="priority">עדיפות</Label>
            <Select value={priority} onValueChange={(value: any) => setPriority(value)}>
              <SelectTrigger className="text-right">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="low">נמוכה</SelectItem>
                <SelectItem value="medium">בינונית</SelectItem>
                <SelectItem value="high">גבוהה</SelectItem>
                <SelectItem value="urgent">דחופה</SelectItem>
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
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.txt"
                  multiple
                />
                <label htmlFor="file-upload" className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <Paperclip className="w-4 h-4 text-gray-500" />
                  <span className="text-sm text-gray-700">בחר קבצים</span>
                </label>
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
            disabled={isSending || !selectedProjectId || !title.trim() || !description.trim()} 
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
