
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
    <div
      className="bg-gray-50 p-2 md:p-4 w-full"
      dir="rtl"
      style={{
        zIndex: 0,
        position: window.innerWidth < 768 ? 'fixed' : 'static',
        inset: window.innerWidth < 768 ? 0 : undefined,
        overflow: window.innerWidth < 768 ? 'hidden' : 'auto',
        minHeight: '100vh',
        maxWidth: '100vw',
      }}
      onTouchMove={e => {
        if (window.innerWidth < 768) e.preventDefault();
      }}
    >
      <div className="max-w-7xl mx-auto h-full flex flex-col space-y-4 md:space-y-6 md:block md:h-auto w-full">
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
