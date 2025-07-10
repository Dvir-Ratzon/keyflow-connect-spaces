
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useHeaderHeight } from '@/hooks/useHeaderHeight';

const TenantHomePage = () => {
  const { dimensions, headerRef } = useHeaderHeight();

  // Prevent scrolling and stay at top
  useEffect(() => {
    // Force scroll to top without animation
    window.scrollTo(0, 0);
    
    // Prevent all scrolling on the main page
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';
    
    // Prevent touch scrolling
    const preventScroll = (e: TouchEvent) => {
      e.preventDefault();
    };
    
    document.addEventListener('touchmove', preventScroll, { passive: false });
    
    return () => {
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
      document.removeEventListener('touchmove', preventScroll);
    };
  }, []);

  return (
    <div
      className="bg-gray-50 w-full h-screen flex flex-col overflow-hidden fixed inset-0"
      dir="rtl"
    >
      <div className="max-w-7xl mx-auto h-full flex flex-col w-full">
        {/* Welcome Header */}
        <div ref={headerRef} className="flex-shrink-0 p-3 pb-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div 
          className="w-full p-3 pt-3"
          style={{
            height: dimensions.isReady ? `${dimensions.availableChatHeight}px` : '70vh'
          }}
        >
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
