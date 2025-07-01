import React from 'react';
import { useAuth } from '@/hooks/useAuth';
import UserPreferencesForm from '@/components/settings/UserPreferencesForm';
import MaintenancePanel from './settings/MaintenancePanel';

const ContractorSettingsPage = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6" dir="rtl">
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">הגדרות</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">העדפות משתמש</h2>
            <UserPreferencesForm />
          </div>
          
          <div>
            <h2 className="text-lg font-semibold text-gray-800 mb-4">תחזוקת מערכת</h2>
            <MaintenancePanel />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractorSettingsPage;
