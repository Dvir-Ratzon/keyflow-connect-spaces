
import { useState, useEffect, useRef, RefObject } from 'react';
import { useDeviceDetection } from './useDeviceDetection';

interface LayoutDimensions {
  viewportHeight: number;
  headerHeight: number;
  availableHeight: number;
  safeAreaTop: number;
  safeAreaBottom: number;
  isKeyboardVisible: boolean;
  containerStyles: React.CSSProperties;
  chatStyles: React.CSSProperties;
}

export const useResponsiveLayout = (headerRef?: RefObject<HTMLElement>): LayoutDimensions => {
  const deviceInfo = useDeviceDetection();
  const [dimensions, setDimensions] = useState<LayoutDimensions>(() => {
    const initialHeight = typeof window !== 'undefined' 
      ? (window.visualViewport?.height || window.innerHeight) 
      : 800;
    
    return {
      viewportHeight: initialHeight,
      headerHeight: 0,
      availableHeight: initialHeight,
      safeAreaTop: 0,
      safeAreaBottom: 0,
      isKeyboardVisible: false,
      containerStyles: {},
      chatStyles: {},
    };
  });

  const measureHeaderHeight = () => {
    if (headerRef?.current) {
      const rect = headerRef.current.getBoundingClientRect();
      return Math.max(rect.height, getMinHeaderHeight());
    }
    return getMinHeaderHeight();
  };

  const getMinHeaderHeight = () => {
    // Return minimum header heights to prevent layout shifts
    switch (deviceInfo.type) {
      case 'iPhone':
        return deviceInfo.hasNotch ? 120 : 100;
      case 'iPad':
        return 140;
      case 'Samsung':
      case 'Android':
        return 110;
      default:
        return 100;
    }
  };

  const calculateSafeAreas = () => {
    let safeAreaTop = 0;
    let safeAreaBottom = 0;

    if (deviceInfo.hasSafeArea) {
      // Use CSS env() values if available, otherwise use device-specific values
      if (typeof window !== 'undefined' && 'CSS' in window && 'supports' in window.CSS) {
        try {
          const rootStyle = getComputedStyle(document.documentElement);
          const envTop = rootStyle.getPropertyValue('env(safe-area-inset-top)');
          const envBottom = rootStyle.getPropertyValue('env(safe-area-inset-bottom)');
          
          if (envTop) safeAreaTop = parseInt(envTop.replace('px', '')) || deviceInfo.statusBarHeight;
          if (envBottom) safeAreaBottom = parseInt(envBottom.replace('px', '')) || deviceInfo.homeIndicatorHeight;
        } catch (e) {
          // Fallback to device-specific values
          safeAreaTop = deviceInfo.statusBarHeight;
          safeAreaBottom = deviceInfo.homeIndicatorHeight;
        }
      } else {
        safeAreaTop = deviceInfo.statusBarHeight;
        safeAreaBottom = deviceInfo.homeIndicatorHeight;
      }
    }

    return { safeAreaTop, safeAreaBottom };
  };

  const updateDimensions = () => {
    // Enhanced viewport height calculation with fallbacks
    const visualViewport = window.visualViewport;
    let viewportHeight: number;
    
    if (visualViewport) {
      viewportHeight = visualViewport.height;
    } else {
      viewportHeight = window.innerHeight;
    }
    
    // Ensure we have a valid height
    viewportHeight = Math.max(viewportHeight, 400);
    
    const headerHeight = measureHeaderHeight();
    const { safeAreaTop, safeAreaBottom } = calculateSafeAreas();
    
    // Enhanced keyboard detection
    const standardHeight = window.screen?.height || window.innerHeight;
    const isKeyboardVisible = viewportHeight < standardHeight * 0.7;
    
    const availableHeight = Math.max(
      viewportHeight - headerHeight - safeAreaTop - safeAreaBottom,
      200 // Minimum height
    );

    // Generate container styles with enhanced positioning
    const containerStyles: React.CSSProperties = {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      height: viewportHeight,
      maxHeight: viewportHeight,
      minHeight: viewportHeight,
      overflow: 'hidden',
      paddingTop: safeAreaTop,
      paddingBottom: safeAreaBottom,
      touchAction: 'none',
      overscrollBehavior: 'none',
      WebkitOverflowScrolling: 'auto',
      willChange: 'transform',
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden',
      transform: 'translateZ(0)',
      WebkitTransform: 'translateZ(0)',
      contain: 'layout style paint',
      ...(deviceInfo.type === 'iPhone' && deviceInfo.hasNotch && {
        paddingTop: Math.max(safeAreaTop, 44),
        paddingBottom: Math.max(safeAreaBottom, 34),
      }),
    };

    // Generate chat styles with enhanced stability
    const chatStyles: React.CSSProperties = {
      height: availableHeight,
      maxHeight: availableHeight,
      minHeight: Math.max(availableHeight, 200),
      overflow: 'hidden',
      willChange: 'transform',
      backfaceVisibility: 'hidden',
      WebkitBackfaceVisibility: 'hidden',
      transform: 'translateZ(0)',
      WebkitTransform: 'translateZ(0)',
      ...(isKeyboardVisible && {
        height: Math.max(availableHeight - 50, 150),
        maxHeight: Math.max(availableHeight - 50, 150),
      }),
    };

    setDimensions({
      viewportHeight,
      headerHeight,
      availableHeight,
      safeAreaTop,
      safeAreaBottom,
      isKeyboardVisible,
      containerStyles,
      chatStyles,
    });
  };

  useEffect(() => {
    // Initial measurement with delay to ensure DOM is ready
    const initialTimer = setTimeout(updateDimensions, 0);
    
    // Debounced update function to prevent excessive recalculations
    let debounceTimer: NodeJS.Timeout;
    const debouncedUpdate = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(updateDimensions, 100);
    };

    const handleResize = () => debouncedUpdate();
    const handleOrientationChange = () => {
      // Delay to ensure orientation change is complete
      setTimeout(debouncedUpdate, 200);
    };

    // Event listeners
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
      window.visualViewport.addEventListener('scroll', () => {
        // Prevent scroll but allow resize updates
        window.scrollTo(0, 0);
        debouncedUpdate();
      });
    }

    // ResizeObserver for header changes
    const observer = new ResizeObserver(() => {
      debouncedUpdate();
    });

    if (headerRef?.current) {
      observer.observe(headerRef.current);
    }

    return () => {
      clearTimeout(initialTimer);
      clearTimeout(debounceTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleResize);
      }
      
      observer.disconnect();
    };
  }, [deviceInfo, headerRef]);

  return dimensions;
};
