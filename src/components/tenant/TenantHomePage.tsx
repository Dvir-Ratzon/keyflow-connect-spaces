
import React from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';

const TenantHomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <TenantWelcomeHeader />
      </div>
    </div>
  );
};

export default TenantHomePage;
