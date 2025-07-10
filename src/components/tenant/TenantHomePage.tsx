
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useChatHeight } from '@/hooks/useChatHeight';

const TenantHomePage = () => {
  const { containerHeight, shouldPreventScroll } = useChatHeight();

  // מניעת גלילה בדף הראשי כשצריך
  useEffect(() => {
    if (shouldPreventScroll) {
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
    };
  }, [shouldPreventScroll]);

  // גלילה לראש הדף בטעינה
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div
      className="bg-gray-50 p-2 md:p-4 w-full flex flex-col"
      dir="rtl"
      style={{
        height: `${containerHeight}px`,
        maxHeight: `${containerHeight}px`,
        overflow: 'hidden'
      }}
    >
      <div className="max-w-7xl mx-auto h-full flex flex-col space-y-4 w-full">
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
