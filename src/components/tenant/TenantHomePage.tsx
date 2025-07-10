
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
  const isScrollLocked = useRef(false);

  // Enhanced scroll prevention with multiple layers of protection
  useEffect(() => {
    // Immediate scroll lock
    const lockScroll = () => {
      if (isScrollLocked.current) return;
      isScrollLocked.current = true;
      
      // Force immediate scroll to top
      window.scrollTo(0, 0);
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;
      
      // Lock body scroll
      document.body.style.overflow = 'hidden';
      document.documentElement.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.top = '0';
      document.body.style.left = '0';
      document.body.style.right = '0';
      document.body.style.bottom = '0';
      
      // Prevent scroll restoration
      if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
      }
      
      // Additional container positioning
      if (containerRef.current) {
        containerRef.current.scrollTop = 0;
      }
    };

    // Apply immediate lock
    lockScroll();
    
    // Multiple timing-based locks to override any browser behavior
    const timeouts = [0, 10, 50, 100, 200, 500, 1000];
    const cleanup: NodeJS.Timeout[] = [];
    
    timeouts.forEach(delay => {
      const timer = setTimeout(() => {
        lockScroll();
        
        // Use requestAnimationFrame for even more precise control
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
          if (containerRef.current) {
            containerRef.current.scrollTop = 0;
          }
        });
      }, delay);
      cleanup.push(timer);
    });
    
    // Continuous monitoring with intersection observer
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.target === containerRef.current && entry.boundingClientRect.top !== 0) {
          window.scrollTo(0, 0);
          document.documentElement.scrollTop = 0;
          document.body.scrollTop = 0;
        }
      });
    }, { threshold: [0, 1] });
    
    if (containerRef.current) {
      observer.observe(containerRef.current);
    }
    
    // Event listeners with passive: false for maximum control
    const preventScroll = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
      window.scrollTo(0, 0);
      return false;
    };
    
    const scrollEvents = ['scroll', 'wheel', 'touchmove', 'keydown'];
    scrollEvents.forEach(event => {
      window.addEventListener(event, preventScroll, { passive: false, capture: true });
      document.addEventListener(event, preventScroll, { passive: false, capture: true });
    });
    
    return () => {
      // Cleanup
      cleanup.forEach(timer => clearTimeout(timer));
      observer.disconnect();
      scrollEvents.forEach(event => {
        window.removeEventListener(event, preventScroll, true);
        document.removeEventListener(event, preventScroll, true);
      });
      
      // Restore scroll ability when leaving the page
      document.body.style.overflow = '';
      document.documentElement.style.overflow = '';
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.bottom = '';
      isScrollLocked.current = false;
    };
  }, []);

  // Enhanced visual viewport handling with debouncing
  useEffect(() => {
    if (!window.visualViewport) return;
    
    let debounceTimer: NodeJS.Timeout;
    
    const handleViewportChange = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        // Ensure we stay at top even during viewport changes
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
        
        if (containerRef.current) {
          containerRef.current.scrollTop = 0;
        }
      }, 50);
    };
    
    window.visualViewport.addEventListener('resize', handleViewportChange);
    window.visualViewport.addEventListener('scroll', handleViewportChange);
    
    return () => {
      clearTimeout(debounceTimer);
      window.visualViewport?.removeEventListener('resize', handleViewportChange);
      window.visualViewport?.removeEventListener('scroll', handleViewportChange);
    };
  }, []);

  return (
    <>
      {/* CSS to prevent any layout shifts and scrolling */}
      <style>
        {`
          html, body {
            overflow: hidden !important;
            position: fixed !important;
            top: 0 !important;
            left: 0 !important;
            right: 0 !important;
            bottom: 0 !important;
            touch-action: none !important;
            overscroll-behavior: none !important;
            scroll-behavior: auto !important;
            -webkit-overflow-scrolling: auto !important;
          }
          
          * {
            scroll-behavior: auto !important;
            -webkit-overflow-scrolling: auto !important;
          }
          
          .tenant-home-container {
            will-change: transform !important;
            backface-visibility: hidden !important;
            -webkit-backface-visibility: hidden !important;
            transform: translateZ(0) !important;
            -webkit-transform: translateZ(0) !important;
            contain: layout style paint !important;
          }
          
          @media screen and (max-width: 768px) {
            body {
              height: 100vh !important;
              height: 100dvh !important;
              max-height: 100vh !important;
              max-height: 100dvh !important;
            }
          }
        `}
      </style>
      
      <div
        ref={containerRef}
        className="tenant-home-container bg-gray-50 w-full h-full"
        dir="rtl"
        style={{
          ...layout.containerStyles,
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          height: '100vh',
          maxHeight: '100vh',
          minHeight: '100vh',
          overflow: 'hidden',
          zIndex: 0,
          touchAction: 'none',
          overscrollBehavior: 'none',
          WebkitOverflowScrolling: 'auto',
          willChange: 'transform',
          backfaceVisibility: 'hidden',
          WebkitBackfaceVisibility: 'hidden',
          transform: 'translateZ(0)',
          WebkitTransform: 'translateZ(0)',
          contain: 'layout style paint',
        }}
      >
        {/* CSS Grid Layout with fixed positioning */}
        <div 
          className="h-full w-full grid grid-rows-[auto_1fr] gap-2 md:gap-4 max-w-7xl mx-auto p-2 md:p-4"
          style={{
            gridTemplateRows: `auto ${layout.availableHeight}px`,
            height: '100%',
            overflow: 'hidden',
            minHeight: layout.viewportHeight || '100vh',
          }}
        >
          {/* Header Section with fixed min-height to prevent layout shifts */}
          <div 
            ref={headerRef} 
            className="flex-shrink-0 w-full"
            style={{
              minHeight: deviceInfo.type === 'iPhone' ? '120px' : 
                         deviceInfo.type === 'iPad' ? '140px' : '100px',
              willChange: 'transform',
            }}
          >
            <TenantWelcomeHeader />
          </div>
          
          {/* Chat Section with calculated available height */}
          <div 
            className="w-full min-h-0 overflow-hidden"
            style={{
              willChange: 'transform',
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
    </>
  );
};

export default TenantHomePage;
