
import React from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import { Label } from '@/components/ui/label';
import {
  Search,
  Filter,
  User,
  ArrowUpNarrowWide,
  ArrowDownNarrowWide
} from 'lucide-react';

interface Project {
  id: string;
  name: string;
}

interface TenantFiltersProps {
  searchTerm: string;
  onSearchChange: (value: string) => void;
  filterProject: string;
  onFilterProjectChange: (value: string) => void;
  sortOrder: 'newest' | 'oldest' | 'name';
  onSortOrderChange: (value: 'newest' | 'oldest' | 'name') => void;
  projects: Project[];
  isFilterDialogOpen: boolean;
  setIsFilterDialogOpen: (open: boolean) => void;
}

export const TenantFilters: React.FC<TenantFiltersProps> = ({
  searchTerm,
  onSearchChange,
  filterProject,
  onFilterProjectChange,
  sortOrder,
  onSortOrderChange,
  projects,
  isFilterDialogOpen,
  setIsFilterDialogOpen,
}) => {
  return (
    <div className="flex flex-col sm:flex-row gap-3 lg:min-w-96">
      <div className="relative flex-1">
        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
        <Input
          placeholder="חפש דייר או מזהה..."
          className="pr-10 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 text-right"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          dir="rtl"
        />
      </div>

      {/* Filters and Sort for larger screens */}
      <div className="hidden md:flex gap-3">
        <Select value={filterProject} onValueChange={onFilterProjectChange} dir="rtl">
          <SelectTrigger className="w-48 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 flex-row-reverse text-right justify-end">
            <SelectValue className="text-right">
              {filterProject === 'all' ? 'כל הפרויקטים' : projects.find(p => p.id === filterProject)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="text-right bg-white" dir="rtl">
            <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
            {projects.map((project) => (
              <SelectItem key={project.id} value={project.id} className="text-right">
                {project.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button
          variant="outline"
          className="gap-2 bg-white border-gray-200 hover:bg-gray-50 shadow-md transition-all duration-200 hover:shadow-lg"
          onClick={() => onSortOrderChange(sortOrder === 'name' ? 'newest' : sortOrder === 'newest' ? 'oldest' : 'name')}
        >
          {sortOrder === 'name' ? <User className="w-4 h-4" /> : sortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
          {sortOrder === 'name' ? 'לפי שם' : sortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
        </Button>
      </div>

      {/* Filter and Sort button for mobile */}
      <Dialog open={isFilterDialogOpen} onOpenChange={setIsFilterDialogOpen}>
        <DialogTrigger asChild>
          <Button
            variant="outline"
            className="md:hidden gap-2 bg-white border-gray-200 hover:bg-gray-50 shadow-md transition-all duration-200 hover:shadow-lg"
          >
            <Filter className="w-4 h-4" />
            סינון ומיון
          </Button>
        </DialogTrigger>
        <DialogContent className="sm:max-w-[425px] rounded-xl bg-white" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">סינון ומיון דיירים</DialogTitle>
            <DialogDescription className="text-right">
              בחר אפשרויות סינון ומיון עבור רשימת הדיירים.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="project" className="text-right col-span-1">פרויקט</Label>
              <Select value={filterProject} onValueChange={onFilterProjectChange} dir="rtl">
                <SelectTrigger className="w-48 bg-white border-gray-200 focus:border-blue-400 focus:ring-blue-400 flex-row-reverse text-right justify-end">
                  <SelectValue className="text-right">
                    {filterProject === 'all' ? 'כל הפרויקטים' : projects.find(p => p.id === filterProject)?.name}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="text-right bg-white" dir="rtl">
                  <SelectItem value="all" className="text-right">כל הפרויקטים</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id} className="text-right">
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="sort" className="text-right col-span-1">מיון</Label>
              <Button
                variant="outline"
                className="col-span-3 gap-2 bg-white border-gray-200 hover:bg-gray-50"
                onClick={() => onSortOrderChange(sortOrder === 'name' ? 'newest' : sortOrder === 'newest' ? 'oldest' : 'name')}
              >
                {sortOrder === 'name' ? <User className="w-4 h-4" /> : sortOrder === 'newest' ? <ArrowDownNarrowWide className="w-4 h-4" /> : <ArrowUpNarrowWide className="w-4 h-4" />}
                {sortOrder === 'name' ? 'לפי שם' : sortOrder === 'newest' ? 'החדשים ביותר' : 'הישנים ביותר'}
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" onClick={() => setIsFilterDialogOpen(false)} className="w-full">סגור</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
