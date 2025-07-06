import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search } from 'lucide-react';

interface TenantServiceRequestsFiltersProps {
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
}

const TenantServiceRequestsFilters = ({
  searchTerm,
  setSearchTerm,
  statusFilter,
  setStatusFilter
}: TenantServiceRequestsFiltersProps) => {
  return (
    <Card className="bg-white shadow-sm border border-gray-100">
      <CardContent className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="חיפוש פניות..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pr-10 text-right"
                dir="rtl"
              />
            </div>
          </div>
          
          <div className="sm:w-48">
            <Select value={statusFilter} onValueChange={setStatusFilter} dir="rtl">
              <SelectTrigger className="text-right" dir="rtl">
                <SelectValue placeholder="סינון לפי סטטוס" className="text-right" dir="rtl" />
              </SelectTrigger>
              <SelectContent className="text-right" dir="rtl">
                <SelectItem value="all" className="text-right" dir="rtl">כל הסטטוסים</SelectItem>
                <SelectItem value="pending" className="text-right" dir="rtl">ממתין</SelectItem>
                <SelectItem value="in_progress" className="text-right" dir="rtl">בטיפול</SelectItem>
                <SelectItem value="completed" className="text-right" dir="rtl">הושלם</SelectItem>
                <SelectItem value="cancelled" className="text-right" dir="rtl">בוטל</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default TenantServiceRequestsFilters;
