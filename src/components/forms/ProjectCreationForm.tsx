
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ProjectFormData } from '@/lib/formSchemas';

interface ProjectCreationFormProps {
  onSubmit: (data: ProjectFormData) => Promise<void>;
  loading: boolean;
  onCancel: () => void;
}

export const ProjectCreationForm = ({ onSubmit, loading, onCancel }: ProjectCreationFormProps) => {
  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    address: '',
    start_date: new Date(),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Ensure all required fields are filled before submitting
    if (!formData.name.trim() || !formData.address.trim()) {
      return;
    }
    
    await onSubmit(formData);
    
    // Reset form after successful submission
    setFormData({
      name: '',
      address: '',
      start_date: new Date(),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">שם הפרויקט *</Label>
        <Input
          id="name"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          placeholder="הכנס שם פרויקט"
          required
          className="text-right"
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="address">כתובת *</Label>
        <Input
          id="address"
          value={formData.address}
          onChange={(e) => setFormData({ ...formData, address: e.target.value })}
          placeholder="הכנס כתובת"
          required
          className="text-right"
          disabled={loading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="start_date">תאריך התחלה *</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                "w-full justify-start text-right font-normal",
                !formData.start_date && "text-muted-foreground"
              )}
              disabled={loading}
            >
              <CalendarIcon className="ml-2 h-4 w-4" />
              {formData.start_date ? (
                format(formData.start_date, "dd/MM/yyyy")
              ) : (
                <span>בחר תאריך</span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={formData.start_date}
              onSelect={(date) => date && setFormData({ ...formData, start_date: date })}
              initialFocus
              className={cn("p-3 pointer-events-auto")}
            />
          </PopoverContent>
        </Popover>
      </div>

      <div className="flex justify-end gap-2 pt-4">
        <Button 
          type="button" 
          variant="outline" 
          onClick={onCancel}
          disabled={loading}
        >
          ביטול
        </Button>
        <Button 
          type="submit" 
          disabled={loading || !formData.name.trim() || !formData.address.trim()}
          className="min-w-[100px]"
        >
          {loading ? 'יוצר...' : 'צור פרויקט'}
        </Button>
      </div>
    </form>
  );
};
