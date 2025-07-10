
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const TenantHomePage = () => {
  // Scroll to top when component mounts and prevent scrolling
  useEffect(() => {
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, []);

  return (
    <div
      className="bg-gray-50 w-full h-screen flex flex-col overflow-hidden"
      dir="rtl"
      onTouchMove={e => e.preventDefault()}
    >
      <div className="max-w-7xl mx-auto h-full flex flex-col w-full p-3 gap-3">
        {/* Welcome Header */}
        <div className="flex-shrink-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div className="flex-1 min-h-0 w-full">
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
