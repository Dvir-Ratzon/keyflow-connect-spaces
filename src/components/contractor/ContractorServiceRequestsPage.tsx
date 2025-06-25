
import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import { LoadingOverlay } from '@/components/ui/loading-overlay';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const ContractorServiceRequestsPage = () => {
  const { profile } = useAuth();

  const handleCreateRequest = () => {
    console.log('Create new request');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6" dir="rtl">
      <div className="space-y-6">
        {/* Header with create button */}
        <div className="p-6 bg-white border border-gray-200 shadow-lg rounded-2xl">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold text-gray-900 text-right">
              ניהול בקשות שירות
            </h2>
            <Button 
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white shadow-md hover:shadow-lg transition-all duration-300 transform hover:scale-105 px-5 py-2 h-11 text-sm font-medium rounded-xl"
              onClick={handleCreateRequest}
            >
              <Plus className="w-4 h-4 ml-2" />
              בקשה חדשה
            </Button>
          </div>
        </div>

        {/* Empty content area */}
        <div className="p-12 bg-white border border-gray-200 shadow-lg rounded-2xl text-center">
          <p className="text-gray-500 text-lg">
            הדף ריק - מוכן לבנייה מחדש
          </p>
        </div>
      </div>
    </div>
  );
};

export default ContractorServiceRequestsPage;
