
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
  isLandscape: boolean;
  scaleFactor: number;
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
      isLandscape: false,
      scaleFactor: 1,
    };
  });

  const measureHeaderHeight = (): number => {
    if (headerRef?.current) {
      const rect = headerRef.current.getBoundingClientRect();
      return rect.height;
    }
    
    // Enhanced fallback based on device type and orientation
    if (deviceInfo.isLandscape) {
      return deviceInfo.type === 'iPad' ? 80 : 60;
    }
    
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
    let safeAreaTop = deviceInfo.statusBarHeight;
    let safeAreaBottom = deviceInfo.homeIndicatorHeight;

    // Use CSS env() values if available (more accurate)
    if (typeof window !== 'undefined' && CSS.supports('padding-top', 'env(safe-area-inset-top)')) {
      try {
        const testElement = document.createElement('div');
        testElement.style.position = 'fixed';
        testElement.style.top = '0';
        testElement.style.left = '0';
        testElement.style.width = '1px';
        testElement.style.height = '1px';
        testElement.style.paddingTop = 'env(safe-area-inset-top)';
        testElement.style.paddingBottom = 'env(safe-area-inset-bottom)';
        testElement.style.visibility = 'hidden';
        testElement.style.pointerEvents = 'none';
        
        document.body.appendChild(testElement);
        
        const computedStyle = window.getComputedStyle(testElement);
        const topPadding = parseInt(computedStyle.paddingTop) || safeAreaTop;
        const bottomPadding = parseInt(computedStyle.paddingBottom) || safeAreaBottom;
        
        document.body.removeChild(testElement);
        
        safeAreaTop = topPadding;
        safeAreaBottom = bottomPadding;
      } catch (e) {
        // Fallback to device-specific values
        console.warn('Could not measure safe areas, using fallback values');
      }
    }

    return { safeAreaTop, safeAreaBottom };
  };

  const updateDimensions = () => {
    const visualViewport = window.visualViewport;
    const viewportHeight = visualViewport ? visualViewport.height : window.innerHeight;
    const headerHeight = measureHeaderHeight();
    const { safeAreaTop, safeAreaBottom } = calculateSafeAreas();
    
    // Enhanced keyboard detection
    const originalHeight = window.innerHeight;
    const isKeyboardVisible = viewportHeight < originalHeight * 0.75;
    
    // Calculate scale factor for responsive scaling
    const baseWidth = 375; // iPhone reference width
    const currentWidth = deviceInfo.viewportWidth;
    const scaleFactor = Math.min(Math.max(currentWidth / baseWidth, 0.8), 1.5);
    
    const availableHeight = Math.max(
      viewportHeight - headerHeight - safeAreaTop - safeAreaBottom,
      200 // Minimum height
    );

    // Enhanced container styles with better positioning
    const containerStyles: React.CSSProperties = {
      position: deviceInfo.type !== 'Desktop' ? 'fixed' : 'relative',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: deviceInfo.type !== 'Desktop' ? viewportHeight : '100vh',
      maxHeight: deviceInfo.type !== 'Desktop' ? viewportHeight : '100vh',
      overflow: 'hidden',
      paddingTop: safeAreaTop,
      paddingBottom: safeAreaBottom,
      touchAction: 'pan-y',
      overscrollBehavior: 'none',
      WebkitOverflowScrolling: 'touch',
      // Force hardware acceleration
      transform: 'translate3d(0, 0, 0)',
      backfaceVisibility: 'hidden',
      // Prevent bouncing on iOS
      ...(deviceInfo.type === 'iPhone' && {
        WebkitTouchCallout: 'none',
        WebkitUserSelect: 'none',
      }),
    };

    // Enhanced chat styles with keyboard consideration
    const chatStyles: React.CSSProperties = {
      height: availableHeight,
      maxHeight: availableHeight,
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      // Adjust for keyboard
      ...(isKeyboardVisible && {
        height: Math.max(availableHeight - 50, 150),
        maxHeight: Math.max(availableHeight - 50, 150),
      }),
      // Smooth transitions
      transition: 'height 0.2s ease-out, max-height 0.2s ease-out',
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
      isLandscape: deviceInfo.isLandscape,
      scaleFactor,
    });
  };

  useEffect(() => {
    // Initial measurement
    updateDimensions();

    let rafId: number;
    let debounceTimer: NodeJS.Timeout;

    const debouncedUpdate = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(updateDimensions);
      }, 100);
    };

    const immediateUpdate = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateDimensions);
    };

    // Event listeners with passive option for better performance
    window.addEventListener('resize', debouncedUpdate, { passive: true });
    window.addEventListener('orientationchange', () => {
      // Delay for orientation change completion
      setTimeout(immediateUpdate, 200);
    }, { passive: true });
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', immediateUpdate, { passive: true });
      window.visualViewport.addEventListener('scroll', immediateUpdate, { passive: true });
    }

    // Header size observer
    const observer = new ResizeObserver(() => {
      debouncedUpdate();
    });

    if (headerRef?.current) {
      observer.observe(headerRef.current);
    }

    return () => {
      clearTimeout(debounceTimer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', debouncedUpdate);
      window.removeEventListener('orientationchange', immediateUpdate);
      
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', immediateUpdate);
        window.visualViewport.removeEventListener('scroll', immediateUpdate);
      }
      
      observer.disconnect();
    };
  }, [deviceInfo, headerRef]);

  return dimensions;
};
