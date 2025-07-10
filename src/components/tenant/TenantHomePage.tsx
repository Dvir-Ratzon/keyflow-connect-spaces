
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useDeviceInfo } from '@/hooks/use-mobile';

const TenantHomePage = () => {
  const deviceInfo = useDeviceInfo();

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

  // Calculate dynamic heights based on device info
  const calculateHeights = () => {
    if (!deviceInfo.isMobile) {
      return {
        containerHeight: '100dvh',
        chatHeight: 'calc(100dvh - 140px)', // Reduced from 170px
      };
    }

    // For mobile devices, use dynamic viewport height
    return {
      containerHeight: '100dvh',
      chatHeight: 'calc(100dvh - 120px)', // Consistent header height
    };
  };

  const heights = calculateHeights();

  return (
    <div
      className="bg-gray-50 w-full flex flex-col"
      dir="rtl"
      style={{
        height: heights.containerHeight,
        minHeight: heights.containerHeight,
        maxWidth: '100vw',
        paddingTop: deviceInfo.isMobile ? `${deviceInfo.safeAreaTop}px` : '0px',
        paddingBottom: deviceInfo.isMobile ? `${deviceInfo.safeAreaBottom}px` : '0px',
        overflow: 'hidden',
      }}
      onTouchMove={e => {
        if (deviceInfo.isMobile) e.preventDefault();
      }}
    >
      <div 
        className="max-w-7xl mx-auto h-full flex flex-col w-full"
        style={{
          padding: deviceInfo.isSmallPhone ? '8px' : '12px',
          gap: deviceInfo.isSmallPhone ? '8px' : '12px',
        }}
      >
        {/* Welcome Header */}
        <div className="flex-shrink-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div 
          className="w-full flex-1 min-h-0"
          style={{
            height: heights.chatHeight,
            minHeight: heights.chatHeight,
            maxHeight: heights.chatHeight,
          }}
        >
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
