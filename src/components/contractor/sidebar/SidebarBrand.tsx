
import { FileText } from 'lucide-react';

interface SidebarBrandProps {
  isMobile?: boolean;
}

const SidebarBrand = ({ isMobile = false }: SidebarBrandProps) => {
  const iconSize = isMobile ? "h-5 w-5" : "h-6 w-6";
  const containerSize = isMobile ? "h-10 w-10" : "h-12 w-12";
  
  return (
    <div className="flex items-center">
      <div className={`${containerSize} bg-blue-600 rounded-xl flex items-center justify-center`}>
        <FileText className={`${iconSize} text-white`} />
      </div>
      <div className="mr-4 text-right">
        <span className="text-xl font-bold text-gray-900 block">KeyFlow</span>
        <span className="text-sm text-gray-500">לוח בקרה קבלן</span>
      </div>
    </div>
  );
};

export default SidebarBrand;
