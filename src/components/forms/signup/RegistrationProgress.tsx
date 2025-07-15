
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { CheckCircle, Loader2 } from 'lucide-react';
import { uiLogger } from '@/utils/logger';

interface RegistrationProgressProps {
  progress: {
    step: number;
    total: number;
    message: string;
    isComplete: boolean;
  };
  isVisible: boolean;
}

export const RegistrationProgress = ({ progress, isVisible }: RegistrationProgressProps) => {
  if (!isVisible) {
    return null;
  }

  uiLogger.debug('Registration progress updated', {
    step: progress.step,
    total: progress.total,
    message: progress.message,
    isComplete: progress.isComplete
  });

  const progressPercentage = (progress.step / progress.total) * 100;

  return (
    <Card className="border-blue-200 bg-blue-50">
      <CardContent className="p-4">
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium text-blue-900">
              רישום בתהליך...
            </div>
            <div className="text-xs text-blue-700">
              {progress.step} מתוך {progress.total}
            </div>
          </div>
          
          <Progress 
            value={progressPercentage} 
            className="h-2"
          />
          
          <div className="flex items-center gap-2 text-sm text-blue-800">
            {progress.isComplete ? (
              <CheckCircle className="h-4 w-4 text-green-600" />
            ) : (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}
            <span>{progress.message}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
