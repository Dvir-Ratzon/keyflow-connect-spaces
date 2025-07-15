
import React from 'react';
import { Spinner } from '@/components/ui/spinner';
import { CheckCircle, AlertCircle } from 'lucide-react';
import { RegistrationProgress as RegistrationProgressType } from '@/hooks/registration/useRegistrationSteps';

interface RegistrationProgressProps {
  progress: RegistrationProgressType;
  isVisible: boolean;
}

export const RegistrationProgress: React.FC<RegistrationProgressProps> = ({
  progress,
  isVisible
}) => {
  if (!isVisible) return null;

  const getIcon = () => {
    switch (progress.step) {
      case 'success':
        return <CheckCircle className="w-6 h-6 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-6 h-6 text-red-600" />;
      default:
        return <Spinner size="md" className="text-blue-600" />;
    }
  };

  const getProgressBarColor = () => {
    switch (progress.step) {
      case 'success':
        return 'bg-green-500';
      case 'error':
        return 'bg-red-500';
      default:
        return 'bg-blue-500';
    }
  };

  return (
    <div className="w-full bg-white border border-gray-200 rounded-lg p-6 shadow-sm animate-fade-in">
      <div className="flex items-center gap-3 mb-4">
        {getIcon()}
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900">
            {progress.step === 'success' ? 'הרישום הושלם!' : 'מעבד רישום...'}
          </h3>
          <p className="text-gray-600 text-sm">{progress.message}</p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
        <div 
          className={`h-2 rounded-full transition-all duration-500 ease-out ${getProgressBarColor()}`}
          style={{ width: `${progress.progress}%` }}
        />
      </div>
      
      <div className="text-center text-sm text-gray-500">
        {progress.progress}% הושלם
      </div>

      {progress.step === 'success' && (
        <div className="mt-4 text-center">
          <p className="text-green-600 font-medium">
            ✓ החשבון נוצר בהצלחה
          </p>
          <p className="text-gray-500 text-sm mt-1">
            מועבר לדשבורד...
          </p>
        </div>
      )}
    </div>
  );
};
