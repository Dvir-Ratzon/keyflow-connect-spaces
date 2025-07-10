
import React, { useEffect } from 'react';
import TenantWelcomeHeader from './dashboard/TenantWelcomeHeader';
import TenantChatWindow from './dashboard/TenantChatWindow';
import { useAdvancedDevice, useVirtualKeyboard } from '@/hooks/useAdvancedDevice';

const TenantHomePage = () => {
  const device = useAdvancedDevice();
  const { isKeyboardOpen, keyboardHeight } = useVirtualKeyboard();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Update CSS custom property for keyboard height
  useEffect(() => {
    document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
  }, [keyboardHeight]);

  return (
    <div
      className={`
        bg-background 
        w-full 
        ${device.isMobile ? 'h-mobile-screen overflow-hidden' : 'min-h-screen'}
        ${device.isMobile ? 'fixed inset-0' : 'relative'}
        ${device.hasNotch ? 'pt-safe-top pb-safe-bottom pl-safe-left pr-safe-right' : ''}
      `}
      dir="rtl"
      style={{
        // Prevent bounce scrolling on iOS
        ...(device.isIOS && { WebkitOverflowScrolling: 'touch' }),
      }}
    >
      <div className={`
        max-w-7xl 
        mx-auto 
        h-full 
        flex 
        flex-col 
        ${device.isMobile ? 'gap-2' : 'gap-4 md:gap-6'} 
        ${device.isMobile ? 'p-2' : 'p-4 lg:p-6'}
        w-full
      `}>
        {/* Welcome Header */}
        <div className="flex-shrink-0">
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Window Section */}
        <div className={`
          w-full 
          flex-1 
          min-h-0 
          ${device.isMobile ? 'overflow-hidden' : ''}
        `}>
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
