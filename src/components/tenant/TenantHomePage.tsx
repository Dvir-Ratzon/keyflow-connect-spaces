
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useHeaderHeight } from '@/hooks/useHeaderHeight';

const TenantHomePage = () => {
  const { dimensions, headerRef } = useHeaderHeight();

  // Prevent page scrolling but allow chat scrolling
  useEffect(() => {
    // Force scroll to top without animation
    window.scrollTo(0, 0);
    
    // Prevent scrolling on the body only (not inside components)
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    return () => {
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    };
  }, []);

  return (
    <div
      className="bg-gray-50 min-h-screen flex flex-col overflow-hidden"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto flex flex-col w-full min-h-screen">
        {/* Welcome Header */}
        <div ref={headerRef} className="flex-shrink-0 p-3 pb-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div 
          className="flex-1 w-full p-3 pt-3"
          style={{
            height: dimensions.isReady ? `calc(100vh - ${dimensions.headerHeight}px)` : 'calc(100vh - 200px)'
          }}
        >
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
