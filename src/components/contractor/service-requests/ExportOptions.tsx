
import React, { memo } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { FileDown, FileSpreadsheet, FileText, Download } from 'lucide-react';

interface ExportOptionsProps {
  onExportExcel: () => void;
  onExportPDF: () => void;
  onExportCSV: () => void;
}

const ExportOptions = memo(({
  onExportExcel,
  onExportPDF,
  onExportCSV
}: ExportOptionsProps) => {
  return (
    <DropdownMenu dir="rtl">
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="flex items-center gap-2">
          <FileDown className="w-4 h-4" />
          ייצוא
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuItem onClick={onExportExcel}>
          <FileSpreadsheet className="w-4 h-4 ml-2 text-green-600" />
          ייצוא לExcel
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onExportPDF}>
          <FileText className="w-4 h-4 ml-2 text-red-600" />
          ייצוא לPDF
        </DropdownMenuItem>
        
        <DropdownMenuItem onClick={onExportCSV}>
          <Download className="w-4 h-4 ml-2 text-blue-600" />
          ייצוא לCSV
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

ExportOptions.displayName = 'ExportOptions';

export default ExportOptions;
