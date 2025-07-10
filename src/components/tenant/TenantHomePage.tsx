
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

  // Enhanced scroll prevention and page positioning
  useEffect(() => {
    // Immediate CSS injection to prevent any initial scrolling
    const style = document.createElement('style');
    style.textContent = `
      html, body {
        overflow: hidden !important;
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100% !important;
        height: 100% !important;
        touch-action: none !important;
        overscroll-behavior: none !important;
        -webkit-overflow-scrolling: auto !important;
        scroll-behavior: auto !important;
      }
      
      #root {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100% !important;
        height: 100% !important;
        overflow: hidden !important;
      }
    `;
    document.head.appendChild(style);

    // Disable scroll restoration
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }

    // Multiple immediate scroll locks
    const scrollToTop = () => {
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
    };

    // Immediate scroll lock
    scrollToTop();

    // Prevent any scroll events
    const preventScroll = (e: Event) => {
      if (e.target === document || e.target === document.body || e.target === document.documentElement) {
        e.preventDefault();
        e.stopPropagation();
        scrollToTop();
      }
    };

    const preventWheel = (e: WheelEvent) => {
      if (e.target === document || e.target === document.body || e.target === document.documentElement) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const preventTouch = (e: TouchEvent) => {
      if (e.target === document || e.target === document.body || e.target === document.documentElement) {
        e.preventDefault();
        e.stopPropagation();
      }
    };

    // Add event listeners with options
    document.addEventListener('scroll', preventScroll, { passive: false, capture: true });
    document.addEventListener('wheel', preventWheel, { passive: false, capture: true });
    document.addEventListener('touchmove', preventTouch, { passive: false, capture: true });
    window.addEventListener('scroll', preventScroll, { passive: false, capture: true });

    // Use Intersection Observer to monitor page position
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting || entry.boundingClientRect.top !== 0) {
            scrollToTop();
          }
        });
      },
      { threshold: 1.0, rootMargin: '0px' }
    );

    if (containerRef.current) {
      observer.observe(containerRef.current);
    }

    // Continuous monitoring with RAF
    let animationFrame: number;
    const monitorPosition = () => {
      if (window.scrollY !== 0 || window.scrollX !== 0) {
        scrollToTop();
      }
      animationFrame = requestAnimationFrame(monitorPosition);
    };
    monitorPosition();

    // Cleanup function
    return () => {
      document.head.removeChild(style);
      document.removeEventListener('scroll', preventScroll, { capture: true } as any);
      document.removeEventListener('wheel', preventWheel, { capture: true } as any);
      document.removeEventListener('touchmove', preventTouch, { capture: true } as any);
      window.removeEventListener('scroll', preventScroll, { capture: true } as any);
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, []);

  // Prevent default touch behaviors on the container
  const handleTouchStart = (e: React.TouchEvent) => {
    if (deviceInfo.type !== 'Desktop' && e.target === e.currentTarget) {
      e.preventDefault();
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (deviceInfo.type !== 'Desktop' && e.target === e.currentTarget) {
      e.preventDefault();
    }
  };

  return (
    <div
      ref={containerRef}
      className="bg-gray-50 w-full h-full"
      dir="rtl"
      style={layout.containerStyles}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
    >
      {/* Enhanced CSS Grid Layout with responsive calculations */}
      <div 
        className="h-full w-full grid max-w-7xl mx-auto"
        style={{
          gridTemplateRows: `auto 1fr`,
          gridTemplateAreas: `
            "header"
            "chat"
          `,
          height: '100%',
          overflow: 'hidden',
          padding: deviceInfo.type === 'Desktop' ? '16px' : 
                   deviceInfo.type === 'iPad' ? '12px' : '8px',
          gap: deviceInfo.type === 'Desktop' ? '16px' : 
               deviceInfo.type === 'iPad' ? '12px' : '8px',
        }}
      >
        {/* Header Section - Responsive sizing */}
        <div 
          ref={headerRef} 
          style={{ 
            gridArea: 'header',
            minHeight: 'fit-content',
            maxHeight: deviceInfo.isLandscape ? '60px' : 'auto',
          }}
        >
          <TenantWelcomeHeader />
        </div>
        
        {/* Chat Section - Responsive height calculation */}
        <div 
          style={{ 
            gridArea: 'chat',
            minHeight: 0,
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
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
