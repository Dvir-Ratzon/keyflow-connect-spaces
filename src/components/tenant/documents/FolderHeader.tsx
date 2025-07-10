
import { Upload, Calendar, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FolderHeaderProps {
  folderName: string;
  documentCount: number;
  onUpload: () => void;
}

const FolderHeader = ({ folderName, documentCount, onUpload }: FolderHeaderProps) => {
  return (
    <div className="mb-6">
      {/* Enhanced Blue Info Card with Folder Name */}
      <div className="bg-gradient-to-l from-blue-50 via-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 lg:p-8 border border-blue-100 shadow-sm">
        <div className="space-y-4 sm:space-y-6">
          {/* Folder Name - Main Title */}
          <div className="text-center sm:text-right">
            <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold text-gray-900 mb-2 break-words">
              {folderName}
            </h1>
            <p className="text-sm sm:text-base text-gray-600">נהל את המסמכים שלך בתיקיה זו</p>
          </div>

          {/* Stats and Upload Section */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 sm:gap-6">
            {/* Document Stats */}
            <div className="flex items-center justify-center lg:justify-start gap-4 sm:gap-6 text-sm sm:text-base text-gray-600">
              <div className="flex items-center gap-2">
                <Files className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <span className="font-medium">{documentCount} מסמכים</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                <span>עודכן היום</span>
              </div>
            </div>
            
            {/* Upload Button */}
            <Button
              onClick={onUpload}
              className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 w-full lg:w-auto px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base"
              size="lg"
            >
              <Upload className="h-4 w-4 sm:h-5 sm:w-5 ml-2" />
              <span className="font-medium">העלה מסמך חדש</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FolderHeader;
