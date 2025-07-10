
import React, { useEffect, useRef } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useViewportHeight } from '@/hooks/useViewportHeight';
import { useElementHeight } from '@/hooks/useElementHeight';

const TenantHomePage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const viewportHeight = useViewportHeight();
  const headerHeight = useElementHeight(headerRef);

  // Calculate available height for chat (viewport - header - padding)
  const chatHeight = Math.max(400, viewportHeight - headerHeight - 32); // 32px for padding (16px top + 16px bottom)

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
    
    // Prevent scrolling on the main page for mobile
    const preventScroll = (e: TouchEvent) => {
      if (window.innerWidth < 768) {
        e.preventDefault();
      }
    };

    document.addEventListener('touchmove', preventScroll, { passive: false });
    
    return () => {
      document.removeEventListener('touchmove', preventScroll);
    };
  }, []);

  return (
    <div
      className="bg-gray-50 w-full overflow-hidden"
      dir="rtl"
      style={{
        height: `${viewportHeight}px`,
        maxHeight: `${viewportHeight}px`,
        position: 'relative'
      }}
    >
      {/* Header - positioned at top */}
      <div 
        ref={headerRef}
        className="absolute top-0 left-0 right-0 z-10 p-4"
        style={{
          maxWidth: '100vw'
        }}
      >
        <div className="max-w-7xl mx-auto">
          <TenantWelcomeHeader />
        </div>
      </div>
      
      {/* Chat Window - positioned below header */}
      <div 
        className="absolute left-0 right-0 p-4"
        style={{
          top: `${headerHeight + 16}px`, // Start below header + padding
          height: `${chatHeight}px`,
          maxWidth: '100vw'
        }}
      >
        <div className="max-w-7xl mx-auto h-full">
          <TenantChatWindow height={chatHeight} />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
