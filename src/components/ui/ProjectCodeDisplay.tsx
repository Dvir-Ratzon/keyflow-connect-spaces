
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Copy, Check } from 'lucide-react';
import { toast } from 'sonner';

interface ProjectCodeDisplayProps {
  projectCode: string;
  onClose: () => void;
}

export const ProjectCodeDisplay = ({ projectCode, onClose }: ProjectCodeDisplayProps) => {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('קוד הפרויקט הועתק ללוח');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      toast.error('שגיאה בהעתקת הקוד');
    }
  };

  return (
    <div className="space-y-4 text-center">
      <div className="p-4 bg-green-50 rounded-lg border border-green-200">
        <h3 className="text-lg font-semibold text-green-800 mb-2">
          קוד הפרויקט שלך
        </h3>
        <div className="flex items-center justify-center gap-2">
          <Badge 
            variant="secondary" 
            className="text-2xl font-mono tracking-widest px-4 py-2 bg-white border-2 border-green-300"
          >
            {projectCode}
          </Badge>
          <Button
            variant="outline"
            size="sm"
            onClick={() => copyToClipboard(projectCode)}
            className="flex items-center gap-1"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'הועתק' : 'העתק'}
          </Button>
        </div>
        <p className="text-sm text-green-700 mt-2">
          שתף קוד זה עם הדיירים כדי שיוכלו להצטרף לפרויקט
        </p>
      </div>
      <Button onClick={onClose} className="w-full">
        סיום
      </Button>
    </div>
  );
};
