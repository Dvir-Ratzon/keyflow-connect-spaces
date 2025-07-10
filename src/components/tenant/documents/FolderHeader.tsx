
import { ArrowRight, Folder, Upload, Calendar, Files } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface FolderHeaderProps {
  folderName: string;
  documentCount: number;
  onBack: () => void;
  onUpload: () => void;
}

const FolderHeader = ({ folderName, documentCount, onBack, onUpload }: FolderHeaderProps) => {
  return (
    <div className="mb-6 space-y-4">
      {/* Mobile Back Button */}
      <div className="sm:hidden">
        <Button
          onClick={onBack}
          variant="outline"
          className="w-full justify-center bg-white"
        >
          <ArrowRight className="h-4 w-4 ml-2" />
          חזרה לתיקיות
        </Button>
      </div>

      {/* Desktop Breadcrumb */}
      <div className="hidden sm:flex items-center gap-2">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 transition-colors font-medium"
        >
          <ArrowRight className="h-4 w-4" />
          <span>המסמכים שלי</span>
        </button>
        <span className="text-gray-400">/</span>
        <span className="font-medium text-gray-900">{folderName}</span>
      </div>

      {/* Header Card */}
      <div className="bg-gradient-to-l from-blue-50 via-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-blue-100 rounded-xl">
              <Folder className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-1">
                {folderName}
              </h1>
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1">
                  <Files className="h-4 w-4" />
                  <span>{documentCount} מסמכים</span>
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>עודכן היום</span>
                </div>
              </div>
            </div>
          </div>
          
          <Button
            onClick={onUpload}
            className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 lg:w-auto w-full"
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
