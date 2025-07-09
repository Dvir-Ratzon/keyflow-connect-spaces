
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const TenantHomePage = () => {
  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  return (
    <div className="h-screen bg-gray-50 p-2 md:p-4 overflow-hidden md:overflow-auto" dir="rtl">
      <div className="max-w-7xl mx-auto space-y-4 md:space-y-6 h-full md:h-auto flex flex-col md:block">
        {/* Welcome Header */}
        <div className="flex-shrink-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div className="w-full flex-1 min-h-0 md:flex-none md:min-h-full">
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
