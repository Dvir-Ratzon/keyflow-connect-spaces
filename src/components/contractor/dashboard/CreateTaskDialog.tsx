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
      <DialogContent className="max-w-md bg-gray-50 rounded-xl shadow-xl border border-gray-200" dir="rtl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <Plus className="h-6 w-6 text-blue-600" />
            הוספת משימה חדשה
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div>
            <Label htmlFor="title" className="font-semibold">כותרת המשימה *</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="הכנס כותרת למשימה"
              className="text-right mt-1"
              required
            />
          </div>

          <div>
            <Label htmlFor="description" className="font-semibold">תיאור (אופציונלי)</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="הכנס תיאור למשימה"
              className="text-right min-h-[80px] mt-1"
              rows={3}
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="due_date" className="font-semibold">תאריך יעד (אופציונלי)</Label>
              <Input
                id="due_date"
                type="date"
                value={formData.due_date}
                onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                className="text-right mt-1"
              />
            </div>
            <div className="flex-1">
              <Label htmlFor="status" className="font-semibold">סטטוס</Label>
              <Select value={formData.status} onValueChange={(value: TaskStatus) => setFormData({ ...formData, status: value })}>
                <SelectTrigger className="text-right mt-1" dir="rtl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent dir="rtl">
                  <SelectItem value="To Do">לביצוע</SelectItem>
                  <SelectItem value="In Progress">בתהליך</SelectItem>
                  <SelectItem value="Done">הושלם</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <DialogFooter className="gap-2 mt-4 flex flex-row-reverse">
            <Button
              type="submit"
              disabled={!formData.title.trim() || isCreating}
              className="bg-blue-700 hover:bg-blue-800 text-white rounded-full px-6 py-2 font-bold shadow"
            >
              {isCreating ? 'יוצר...' : 'צור משימה'}
            </Button>
            <Button type="button" variant="outline" onClick={handleCancel} className="rounded-full border-gray-300">
              ביטול
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateTaskDialog;
