
import { Upload, Calendar, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FolderHeaderProps {
  folderName: string;
  documentCount: number;
  onUpload: () => void;
}

const FolderHeader = ({ folderName, documentCount, onUpload }: FolderHeaderProps) => {
  return (
    <div className="mb-6 space-y-4">
      {/* Main Folder Title */}
      <div className="text-center sm:text-right">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
          {folderName}
        </h1>
      </div>

      {/* Info Card */}
      <div className="bg-gradient-to-l from-blue-50 via-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-blue-100 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center justify-center sm:justify-start gap-4 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Files className="h-4 w-4" />
              <span>{documentCount} מסמכים</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="h-4 w-4" />
              <span>עודכן היום</span>
            </div>
          </div>
          
          <Button
            onClick={onUpload}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
            size="lg"
          >
            <Upload className="h-5 w-5 mr-2" />
            <span className="font-medium">העלה מסמך חדש</span>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default FolderHeader;
