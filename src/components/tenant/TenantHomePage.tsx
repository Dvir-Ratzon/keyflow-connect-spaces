
import React, { useEffect, useRef } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useDeviceDetection } from '@/hooks/useDeviceDetection';

const TenantHomePage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const deviceInfo = useDeviceDetection();
  const layout = useResponsiveLayout(headerRef);

  // Ensure page always starts at top and prevent any unwanted scrolling
  useEffect(() => {
    // Force scroll to top immediately
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    
    // Prevent any browser attempts to restore scroll position
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
    
    // Additional safety - ensure container starts at top
    if (containerRef.current) {
      containerRef.current.scrollTop = 0;
    }
    
    // Multiple attempts to ensure scroll stays at top
    const timeouts = [50, 100, 200, 500];
    const cleanup: NodeJS.Timeout[] = [];
    
    timeouts.forEach(delay => {
      const timer = setTimeout(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        if (containerRef.current) {
          containerRef.current.scrollTop = 0;
        }
      }, delay);
      cleanup.push(timer);
    });
    
    return () => cleanup.forEach(timer => clearTimeout(timer));
  }, []);

  // Prevent any touch scrolling on the main container for mobile
  const handleTouchMove = (e: React.TouchEvent) => {
    if (deviceInfo.type !== 'Desktop') {
      e.preventDefault();
    }
  };

  // Prevent wheel scrolling on desktop
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
  };

  return (
    <div
      ref={containerRef}
      className="bg-gray-50 w-full relative"
      dir="rtl"
      style={{
        ...layout.containerStyles,
        minHeight: deviceInfo.type === 'Desktop' ? '100vh' : undefined,
        maxWidth: '100vw',
        zIndex: 0,
        position: deviceInfo.type !== 'Desktop' ? 'fixed' : 'relative',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}
      onTouchMove={handleTouchMove}
      onWheel={handleWheel}
    >
      {/* CSS Grid Layout for perfect responsive control */}
      <div 
        className="h-full w-full grid grid-rows-[auto_1fr] gap-2 md:gap-4 max-w-7xl mx-auto p-2 md:p-4"
        style={{
          gridTemplateRows: `auto ${layout.availableHeight}px`,
          height: '100%',
          overflow: 'hidden',
        }}
      >
        {/* Header Section - Dynamic height */}
        <div ref={headerRef} className="flex-shrink-0 w-full">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Section - Calculated available height */}
        <div className="w-full min-h-0 overflow-hidden">
          <TenantChatWindow 
            style={layout.chatStyles}
            isKeyboardVisible={layout.isKeyboardVisible}
            deviceInfo={deviceInfo}
          />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
