
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface ProjectFormData {
  name: string;
  description: string;
  address: string;
}

interface ProjectCreationFormProps {
  onSubmit: (data: ProjectFormData) => Promise<void>;
  loading: boolean;
  onCancel: () => void;
}

export const ProjectCreationForm = ({ onSubmit, loading, onCancel }: ProjectCreationFormProps) => {
  const [formData, setFormData] = useState<ProjectFormData>({
    name: '',
    description: '',
    address: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
    
    setFormData({
      name: '',
      description: '',
      address: '',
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
        <Label htmlFor="description">תיאור (אופציונלי)</Label>
        <Textarea
          id="description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="תיאור הפרויקט"
          className="text-right"
          rows={3}
          disabled={loading}
        />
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
          disabled={loading}
          className="min-w-[100px]"
        >
          {loading ? 'יוצר...' : 'צור פרויקט'}
        </Button>
      </div>
    </form>
  );
};
