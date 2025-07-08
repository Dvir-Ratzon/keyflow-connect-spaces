
import React from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const TenantHomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <TenantWelcomeHeader />
        
        {/* Chat Window Section */}
        <div className="w-full">
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
