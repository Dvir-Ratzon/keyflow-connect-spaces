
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
      return headerRef.current.getBoundingClientRect().height;
    }
    // Fallback estimates based on device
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
    // Fix the viewport height calculation to handle both window and visualViewport
    const visualViewport = window.visualViewport;
    const viewportHeight = visualViewport ? visualViewport.height : window.innerHeight;
    const headerHeight = measureHeaderHeight();
    const { safeAreaTop, safeAreaBottom } = calculateSafeAreas();
    
    // Detect virtual keyboard
    const isKeyboardVisible = viewportHeight < window.innerHeight * 0.75;
    
    const availableHeight = Math.max(
      viewportHeight - headerHeight - safeAreaTop - safeAreaBottom,
      200 // Minimum height
    );

    // Generate container styles
    const containerStyles: React.CSSProperties = {
      position: deviceInfo.type !== 'Desktop' ? 'fixed' : 'static',
      inset: deviceInfo.type !== 'Desktop' ? 0 : undefined,
      height: deviceInfo.type !== 'Desktop' ? viewportHeight : undefined,
      overflow: 'hidden',
      paddingTop: safeAreaTop,
      paddingBottom: safeAreaBottom,
      ...(deviceInfo.type === 'iPhone' && deviceInfo.hasNotch && {
        paddingTop: Math.max(safeAreaTop, 44),
        paddingBottom: Math.max(safeAreaBottom, 34),
      }),
    };

    // Generate chat styles
    const chatStyles: React.CSSProperties = {
      height: availableHeight,
      maxHeight: availableHeight,
      overflow: 'hidden',
      ...(isKeyboardVisible && {
        height: Math.max(availableHeight - 50, 150),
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
    updateDimensions();

    const handleResize = () => updateDimensions();
    const handleOrientationChange = () => {
      // Delay to ensure orientation change is complete
      setTimeout(updateDimensions, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }

    // Update when header height might change
    const observer = new ResizeObserver(() => {
      updateDimensions();
    });

    if (headerRef?.current) {
      observer.observe(headerRef.current);
    }

    return () => {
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
