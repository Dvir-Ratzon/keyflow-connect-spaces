
import React from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatInterface from './TenantChatInterface';

const TenantHomePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-4 pb-32" dir="rtl">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Welcome Header */}
        <TenantWelcomeHeader />
      </div>
      
      {/* Chat Interface - Fixed at bottom */}
      <TenantChatInterface />
    </div>
  );
};

export default TenantHomePage;
