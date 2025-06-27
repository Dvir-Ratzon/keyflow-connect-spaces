
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2 } from 'lucide-react';

interface ProjectsErrorStateProps {
  onRetry: () => void;
}

const ProjectsErrorState: React.FC<ProjectsErrorStateProps> = ({ onRetry }) => {
  return (
    <Card className="border-red-200 bg-red-50">
      <CardContent className="p-8 text-center">
        <div className="text-red-600 mb-4">
          <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold mb-2">שגיאה בטעינת הנתונים</h3>
          <p className="text-sm text-red-500 mb-4">לא ניתן לטעון את רשימת הפרויקטים</p>
        </div>
        <Button 
          onClick={onRetry} 
          variant="outline" 
          className="border-red-300 text-red-700 hover:bg-red-100"
        >
          נסה שוב
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProjectsErrorState;
