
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
    if (device.isMobile) {
      document.body.style.overflow = 'hidden';
    }
    return () => {
      if (device.isMobile) {
        document.body.style.overflow = '';
      }
    };
  }, [device.isMobile]);

  // Update CSS custom property for keyboard height
  useEffect(() => {
    document.documentElement.style.setProperty('--keyboard-height', `${keyboardHeight}px`);
  }, [keyboardHeight]);

  return (
    <div
      className={`
        bg-background 
        w-full 
        ${device.isMobile ? 'h-mobile-screen fixed inset-0' : 'min-h-screen relative'}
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
        ${device.isMobile ? 'h-full' : 'min-h-screen'}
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
        `}>
          <TenantChatWindow />
        </div>
      </div>
    </div>
  );
};

export default TenantHomePage;
