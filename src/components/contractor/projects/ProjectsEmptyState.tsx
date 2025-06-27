
import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Plus } from 'lucide-react';

interface ProjectsEmptyStateProps {
  onCreateProject: () => void;
}

const ProjectsEmptyState: React.FC<ProjectsEmptyStateProps> = ({ onCreateProject }) => {
  return (
    <Card className="border-0 shadow-md">
      <CardContent className="text-center py-16">
        <Building2 className="mx-auto h-16 w-16 text-gray-300 mb-6" />
        <h3 className="text-xl font-semibold text-gray-900 mb-3">
          עדיין אין פרויקטים
        </h3>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          התחל לנהל את הפרויקטים שלך ויצור את הפרויקט הראשון
        </p>
        <Button 
          onClick={onCreateProject} 
          className="bg-blue-600 hover:bg-blue-700 gap-2 px-6 py-3 text-base"
        >
          <Plus className="h-5 w-5" />
          צור פרויקט ראשון
        </Button>
      </CardContent>
    </Card>
  );
};

export default ProjectsEmptyState;
