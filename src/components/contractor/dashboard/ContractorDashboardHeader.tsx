
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus } from 'lucide-react';

interface ContractorDashboardHeaderProps {
  profileName?: string;
  selectedProjectId: string;
  onProjectChange: (value: string) => void;
  projects: Array<{ id: string; name: string }>;
  onNewMessage: () => void;
}

const ContractorDashboardHeader = ({
  profileName,
  selectedProjectId,
  onProjectChange,
  projects,
  onNewMessage
}: ContractorDashboardHeaderProps) => {
  return (
    <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8" dir="rtl">
      <div className="text-right">
        <h1 className="text-3xl font-bold text-blue-600 mb-2">
          שלום, {profileName?.split(' ')[0] || 'קבלן'}!
        </h1>
        <p className="text-gray-600 text-lg">
          ברוך הבא לפלטפורמת ניהול הדיירים שלך
        </p>
      </div>

      <div className="flex items-center gap-4 justify-end" dir="rtl">
        <Button onClick={onNewMessage} className="bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2">
          <Plus className="h-4 w-4" />
          הודעה חדשה
        </Button>

        <div dir="rtl" className="min-w-[16rem]">
          <Select value={selectedProjectId} onValueChange={onProjectChange} dir="rtl">
            <SelectTrigger className="w-full bg-white border-gray-200 text-right" dir="rtl">
              <SelectValue placeholder="כל הפרויקטים" className="text-right" />
            </SelectTrigger>
            <SelectContent className="bg-white border-gray-200 text-right" align="end" side="bottom" dir="rtl">
              <SelectItem value="all" className="text-right justify-end" dir="rtl">כל הפרויקטים</SelectItem>
              {projects.map((project) => (
                <SelectItem key={project.id} value={project.id} className="text-right justify-end" dir="rtl">
                  {project.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};

export default ContractorDashboardHeader;
