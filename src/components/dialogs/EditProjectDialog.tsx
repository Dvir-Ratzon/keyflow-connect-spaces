
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ProjectWithStats, useUpdateProject } from '@/hooks/useContractorProjectsWithStats';

interface EditProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: ProjectWithStats | null;
}

const EditProjectDialog: React.FC<EditProjectDialogProps> = ({
  open,
  onOpenChange,
  project
}) => {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    status: 'planning' as 'planning' | 'active' | 'completed' | 'paused',
    start_date: ''
  });

  const updateProject = useUpdateProject();

  useEffect(() => {
    if (project) {
      setFormData({
        name: project.name,
        address: project.address,
        status: project.status || 'planning',
        start_date: project.start_date || ''
      });
    }
  }, [project]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!project) return;

    try {
      await updateProject.mutateAsync({
        id: project.id,
        name: formData.name.trim(),
        address: formData.address.trim(),
        status: formData.status,
        start_date: formData.start_date || null,
        contractor_id: project.contractor_id
      });
      
      onOpenChange(false);
    } catch (error) {
      console.error('Error updating project:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="text-right">עריכת פרויקט</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1 text-right">שם הפרויקט</label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
              required
              className="text-right"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-right">כתובת</label>
            <Input
              value={formData.address}
              onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
              required
              className="text-right"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-right">סטטוס</label>
            <Select 
              value={formData.status} 
              onValueChange={(value: 'planning' | 'active' | 'completed' | 'paused') => 
                setFormData(prev => ({ ...prev, status: value }))
              }
            >
              <SelectTrigger className="text-right">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="planning">תכנון</SelectItem>
                <SelectItem value="active">פעיל</SelectItem>
                <SelectItem value="completed">הושלם</SelectItem>
                <SelectItem value="paused">מושהה</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1 text-right">תאריך התחלה</label>
            <Input
              type="date"
              value={formData.start_date}
              onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
              className="text-right"
            />
          </div>

          <div className="flex gap-2 justify-end pt-4">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              ביטול
            </Button>
            <Button type="submit" disabled={updateProject.isPending}>
              {updateProject.isPending ? 'שומר...' : 'שמור שינויים'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditProjectDialog;
