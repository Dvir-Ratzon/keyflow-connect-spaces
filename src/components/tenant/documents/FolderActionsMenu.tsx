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
          className="absolute top-2 left-2 opacity-100 transition-opacity p-1 h-auto w-auto text-gray-600 hover:text-gray-700 hover:bg-gray-100 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreVertical className="h-4 w-4" />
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