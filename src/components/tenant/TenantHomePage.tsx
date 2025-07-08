
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const TenantHomePage = () => {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="min-h-screen bg-gray-50 p-2 md:p-4" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6">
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
