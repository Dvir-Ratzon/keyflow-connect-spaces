import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Wrench } from 'lucide-react';

interface TenantServiceRequestsHeaderProps {
  onOpenMessageDialog: () => void;
}

const TenantServiceRequestsHeader = ({ onOpenMessageDialog }: TenantServiceRequestsHeaderProps) => {
  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="w-full lg:w-auto">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex flex-row-reverse items-center gap-3 text-center lg:text-right justify-center lg:justify-end">
            <Wrench className="h-8 w-8 text-blue-600" />
            פניות שירות
          </h1>
          <p className="text-gray-600 text-center lg:text-right">שלח הודעות לקבלן ונהל את פניות השירות שלך</p>
        </div>
        <Button 
          onClick={onOpenMessageDialog} 
          className="bg-blue-600 hover:bg-blue-700 text-white shadow-md hover:shadow-lg transition-all duration-200 mx-auto lg:mx-0"
        >
          <Plus className="h-4 w-4 ml-2" />
          הודעה חדשה לקבלן
        </Button>
      </div>
    </div>
  );
};

export default TenantServiceRequestsHeader;
