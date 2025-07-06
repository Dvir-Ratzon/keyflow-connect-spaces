
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, User, Calendar, Filter } from 'lucide-react';

interface MessageFilterButtonsProps {
  selectedFilter: string;
  onFilterChange: (filter: string) => void;
  dateFilter: string;
  onDateFilterChange: (filter: string) => void;
}

const MessageFilterButtons = ({
  selectedFilter,
  onFilterChange,
  dateFilter,
  onDateFilterChange
}: MessageFilterButtonsProps) => {
  const messageFilters = [
    { id: 'all', label: 'כל ההודעות', icon: Filter },
    { id: 'general', label: 'הודעות כלליות', icon: Users },
    { id: 'targeted', label: 'הודעות ספציפיות', icon: User },
  ];

  const dateFilters = [
    { id: 'all', label: 'כל התקופה' },
    { id: 'week', label: 'השבוע' },
    { id: 'month', label: 'החודש' },
    { id: 'year', label: 'השנה' },
  ];

  return (
    <div className="bg-white rounded-xl p-4 border border-gray-200 shadow-sm">
      <div className="flex flex-col gap-4">
        {/* Message Type Filters */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Filter className="h-4 w-4" />
            סוג הודעה
          </h3>
          <div className="flex flex-wrap gap-2">
            {messageFilters.map((filter) => {
              const Icon = filter.icon;
              return (
                <Button
                  key={filter.id}
                  variant={selectedFilter === filter.id ? "default" : "outline"}
                  size="sm"
                  onClick={() => onFilterChange(filter.id)}
                  className="gap-2"
                >
                  <Icon className="h-3 w-3" />
                  {filter.label}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Date Filters */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            תקופת זמן
          </h3>
          <div className="flex flex-wrap gap-2">
            {dateFilters.map((filter) => (
              <Badge
                key={filter.id}
                variant={dateFilter === filter.id ? "default" : "outline"}
                className="cursor-pointer hover:bg-blue-50 transition-colors"
                onClick={() => onDateFilterChange(filter.id)}
              >
                {filter.label}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageFilterButtons;
