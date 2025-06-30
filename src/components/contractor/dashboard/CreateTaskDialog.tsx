
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useContractorTasks, TaskStatus } from '@/hooks/useContractorTasks';
import { Plus } from 'lucide-react';

interface CreateTaskDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contractorId?: string;
}

const CreateTaskDialog: React.FC<CreateTaskDialogProps> = ({
  open,
  onOpenChange,
  contractorId
}) => {
  const { createTask, isCreating } = useContractorTasks(contractorId);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    due_date: '',
    status: 'To Do' as TaskStatus,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    createTask({
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      due_date: formData.due_date || undefined,
      status: formData.status,
    });

    // Reset form and close dialog
    setFormData({
      title: '',
      description: '',
      due_date: '',
      status: 'To Do',
    });
    onOpenChange(false);
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      description: '',
      due_date: '',
      status: 'To Do',
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Plus className="h-5 w-5 text-purple-600" />
            הוספת משימה חדשה
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">כותרת המשימה *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="הכנס כותרת למשימה"
              className="text-right"
              required
            />
          </div>

          <div>
            <Label htmlFor="description">תיאור (אופציונלי)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="הכנס תיאור למשימה"
              className="text-right min-h-[80px]"
              rows={3}
            />
          </div>

          <div>
            <Label htmlFor="due_date">תאריך יעד (אופציונלי)</Label>
            <Input
              id="due_date"
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="text-right"
            />
          </div>

          <div>
            <Label htmlFor="status">סטטוס</Label>
            <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData({ ...formData, status: value })}>
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value="To Do">לביצוע</SelectItem>
                <SelectItem value="In Progress">בתהליך</SelectItem>
                <SelectItem value="Done">הושלם</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="submit"
              disabled={!formData.title.trim() || isCreating}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isCreating ? 'יוצר...' : 'צור משימה'}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel}>
              ביטול
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTaskDialog;
