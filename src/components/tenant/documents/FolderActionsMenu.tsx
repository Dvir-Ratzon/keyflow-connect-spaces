import React from 'react';
import { MoreVertical, Edit, Trash2, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FolderActionsMenuProps {
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const FolderActionsMenu = ({ onView, onEdit, onDelete }: FolderActionsMenuProps) => {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="absolute top-2 right-2 opacity-100 transition-all duration-200 min-w-[32px] min-h-[32px] p-2 bg-white/90 hover:bg-white shadow-md border border-gray-200 text-gray-700 hover:text-gray-900 z-20 sm:min-w-[28px] sm:min-h-[28px] sm:p-1 sm:bg-white/70 sm:shadow-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className="h-4 w-4 sm:h-3 sm:w-3" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem 
          onClick={(e) => {
            e.stopPropagation();
            onView();
          }}
          className="text-right"
        >
          <Eye className="h-4 w-4 ml-2" />
          צפה בתיקיה
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
          className="text-right"
        >
          <Edit className="h-4 w-4 ml-2" />
          ערוך שם תיקיה
        </DropdownMenuItem>
        <DropdownMenuItem 
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="text-right text-red-600 focus:text-red-600 focus:bg-red-50"
        >
          <Trash2 className="h-4 w-4 ml-2" />
          מחק תיקיה
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default FolderActionsMenu;