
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
        containerHeight: '100vh',
        chatHeight: 'calc(100vh - 170px)',
      };
    }

    // For mobile devices, use dynamic viewport height and safe areas
    const headerHeight = deviceInfo.isSmallPhone ? 120 : 140; // Estimated header height
    const paddingAndMargins = deviceInfo.isSmallPhone ? 16 : 32; // Padding adjustments
    const availableHeight = deviceInfo.viewportHeight - headerHeight - paddingAndMargins;
    
    return {
      containerHeight: `${deviceInfo.height}px`,
      chatHeight: `${Math.max(400, availableHeight)}px`, // Minimum 400px for usability
    };
  };

  const heights = calculateHeights();

  return (
    <div
      className="bg-gray-50 w-full"
      dir="rtl"
      style={{
        zIndex: 0,
        position: deviceInfo.isMobile ? 'fixed' : 'static',
        inset: deviceInfo.isMobile ? 0 : undefined,
        overflow: deviceInfo.isMobile ? 'hidden' : 'auto',
        height: heights.containerHeight,
        maxWidth: '100vw',
        paddingTop: `${deviceInfo.safeAreaTop}px`,
        paddingBottom: `${deviceInfo.safeAreaBottom}px`,
      }}
      onTouchMove={e => {
        if (deviceInfo.isMobile) e.preventDefault();
      }}
    >
      <div 
        className="max-w-7xl mx-auto h-full flex flex-col w-full"
        style={{
          padding: deviceInfo.isSmallPhone ? '8px' : '16px',
          gap: deviceInfo.isSmallPhone ? '12px' : '24px',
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
            height: deviceInfo.isMobile ? heights.chatHeight : 'auto',
            minHeight: deviceInfo.isMobile ? heights.chatHeight : '600px',
          }}
        >
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
