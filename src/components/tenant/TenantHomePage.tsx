
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const TenantHomePage = () => {
  // Scroll to top when component mounts and after slight delay to ensure all content is loaded
  useEffect(() => {
    // Immediate scroll
    window.scrollTo(0, 0);
    
    // Additional scroll after a short delay to handle any loading delays
    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="w-full h-full p-2 md:p-4 space-y-4 md:space-y-6" dir="rtl">
      <div className="max-w-7xl mx-auto h-full flex flex-col space-y-4 md:space-y-6">
        {/* Welcome Header */}
        <div className="flex-shrink-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div className="flex-1 min-h-0">
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
