
import React, { useEffect, useRef } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useResponsiveLayout } from '@/hooks/useResponsiveLayout';
import { useDeviceDetection } from '@/hooks/useDeviceDetection';

const TenantHomePage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const deviceInfo = useDeviceDetection();
  const layout = useResponsiveLayout(headerRef);

  // Save scroll position and prevent unwanted scrolling
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Prevent touch scrolling on mobile for the main container
  const handleTouchMove = (e: React.TouchEvent) => {
    if (deviceInfo.type !== 'Desktop') {
      e.preventDefault();
    }
  };

  return (
    <div
      className="bg-gray-50 w-full"
      dir="rtl"
      style={{
        ...layout.containerStyles,
        minHeight: deviceInfo.type === 'Desktop' ? '100vh' : undefined,
        maxWidth: '100vw',
        zIndex: 0,
      }}
      onTouchMove={handleTouchMove}
    >
      {/* CSS Grid Layout for perfect responsive control */}
      <div 
        className="h-full w-full grid grid-rows-[auto_1fr] gap-2 md:gap-4 max-w-7xl mx-auto p-2 md:p-4"
        style={{
          gridTemplateRows: `auto ${layout.availableHeight}px`,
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
      
      {/* Device-specific CSS custom properties for advanced responsive behavior */}
      <style jsx>{`
        @supports (padding: max(0px)) {
          .tenant-container {
            padding-top: max(${layout.safeAreaTop}px, env(safe-area-inset-top));
            padding-bottom: max(${layout.safeAreaBottom}px, env(safe-area-inset-bottom));
          }
        }
        
        /* iPhone specific optimizations */
        ${deviceInfo.type === 'iPhone' ? `
          @media only screen and (device-width: 393px) and (device-height: 852px) {
            /* iPhone 14 Pro specific styles */
            .chat-container {
              padding-bottom: 34px; /* Home indicator */
            }
          }
        ` : ''}
        
        /* Samsung Edge specific optimizations */
        ${deviceInfo.type === 'Samsung' ? `
          .chat-container {
            padding-left: 4px;
            padding-right: 4px;
          }
        ` : ''}
        
        /* Tablet specific optimizations */
        ${deviceInfo.type === 'iPad' ? `
          @media (min-width: 768px) and (max-width: 1024px) {
            .chat-container {
              max-width: 95%;
              margin: 0 auto;
            }
          }
        ` : ''}
        
        /* Landscape mode optimizations */
        ${deviceInfo.isLandscape && deviceInfo.type !== 'Desktop' ? `
          .header-container {
            min-height: 80px;
          }
          .chat-container {
            padding-top: 8px;
          }
        ` : ''}
        
        /* Keyboard visible optimizations */
        ${layout.isKeyboardVisible ? `
          .chat-input-area {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 1000;
            background: white;
            border-top: 1px solid #e5e7eb;
          }
        ` : ''}
      `}</style>
    </div>
  );
};

export default TenantHomePage;
