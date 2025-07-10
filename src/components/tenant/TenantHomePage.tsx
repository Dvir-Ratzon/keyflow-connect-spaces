
import React, { useEffect, useRef, useState } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';

const isMobile = () => typeof window !== 'undefined' && window.innerWidth < 768;

const TenantHomePage = () => {
  // Scroll to top when component mounts and after slight delay to ensure all content is loaded
  useEffect(() => {
    window.scrollTo(0, 0);
    const timer = setTimeout(() => {
      window.scrollTo(0, 0);
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // דינמיקת גובה viewport במובייל
  const [viewportHeight, setViewportHeight] = useState(() => {
    if (typeof window === 'undefined') return undefined;
    if (isMobile()) {
      return window.visualViewport?.height || window.innerHeight;
    }
    return undefined;
  });
  const resizeHandler = () => {
    if (isMobile()) {
      setViewportHeight(window.visualViewport?.height || window.innerHeight);
    }
  };
  useEffect(() => {
    if (!isMobile()) return;
    window.addEventListener('resize', resizeHandler);
    window.visualViewport?.addEventListener('resize', resizeHandler);
    return () => {
      window.removeEventListener('resize', resizeHandler);
      window.visualViewport?.removeEventListener('resize', resizeHandler);
    };
  }, []);

  return (
    <div
      className="bg-gray-50 p-2 md:p-4 w-full"
      dir="rtl"
      style={{
        zIndex: 0,
        position: isMobile() ? 'fixed' : 'static',
        inset: isMobile() ? 0 : undefined,
        overflow: isMobile() ? 'hidden' : 'auto',
        minHeight: '100vh',
        maxWidth: '100vw',
        height: isMobile() && viewportHeight ? viewportHeight : undefined,
      }}
      onTouchMove={e => {
        if (isMobile()) e.preventDefault();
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
