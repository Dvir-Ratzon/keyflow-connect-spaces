import { useState, useEffect, useCallback } from 'react';

// Advanced breakpoints for different device categories
const BREAKPOINTS = {
  xs: 0,      // 0-374px (small phones like iPhone SE)
  sm: 375,    // 375-667px (most smartphones)
  md: 668,    // 668-1023px (large phones + small tablets) 
  lg: 1024,   // 1024px+ (tablets + desktop)
} as const;

export type DeviceSize = keyof typeof BREAKPOINTS;

interface DeviceInfo {
  // Screen dimensions
  width: number;
  height: number;
  deviceSize: DeviceSize;
  
  // Device capabilities
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  
  // Platform detection
  isIOS: boolean;
  isAndroid: boolean;
  isSafari: boolean;
  isChrome: boolean;
  
  // Layout considerations
  isPortrait: boolean;
  isLandscape: boolean;
  hasNotch: boolean;
  supportsHover: boolean;
  
  // Safe areas (for notch, navigation bars, etc.)
  safeAreaTop: number;
  safeAreaBottom: number;
  safeAreaLeft: number;
  safeAreaRight: number;
}

const getDeviceSize = (width: number): DeviceSize => {
  if (width < BREAKPOINTS.sm) return 'xs';
  if (width < BREAKPOINTS.md) return 'sm';
  if (width < BREAKPOINTS.lg) return 'md';
  return 'lg';
};

const detectPlatform = () => {
  const userAgent = navigator.userAgent;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent);
  const isAndroid = /Android/.test(userAgent);
  const isSafari = /Safari/.test(userAgent) && !/Chrome/.test(userAgent);
  const isChrome = /Chrome/.test(userAgent);
  
  return { isIOS, isAndroid, isSafari, isChrome };
};

const getSafeAreaValues = (): Pick<DeviceInfo, 'safeAreaTop' | 'safeAreaBottom' | 'safeAreaLeft' | 'safeAreaRight'> => {
  // Get CSS safe area values
  const computedStyle = getComputedStyle(document.documentElement);
  
  return {
    safeAreaTop: parseInt(computedStyle.getPropertyValue('--safe-area-top') || '0', 10),
    safeAreaBottom: parseInt(computedStyle.getPropertyValue('--safe-area-bottom') || '0', 10),
    safeAreaLeft: parseInt(computedStyle.getPropertyValue('--safe-area-left') || '0', 10),
    safeAreaRight: parseInt(computedStyle.getPropertyValue('--safe-area-right') || '0', 10),
  };
};

export const useAdvancedDevice = () => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const deviceSize = getDeviceSize(width);
    const platform = detectPlatform();
    
    return {
      width,
      height,
      deviceSize,
      isMobile: deviceSize === 'xs' || deviceSize === 'sm',
      isTablet: deviceSize === 'md',
      isDesktop: deviceSize === 'lg',
      isPortrait: height > width,
      isLandscape: width > height,
      hasNotch: platform.isIOS && width >= 375, // iPhone X and newer
      supportsHover: window.matchMedia('(hover: hover)').matches,
      ...platform,
      ...getSafeAreaValues(),
    };
  });

  const updateDeviceInfo = useCallback(() => {
    const width = window.innerWidth;
    const height = window.innerHeight;
    const deviceSize = getDeviceSize(width);
    const platform = detectPlatform();
    
    setDeviceInfo({
      width,
      height,
      deviceSize,
      isMobile: deviceSize === 'xs' || deviceSize === 'sm',
      isTablet: deviceSize === 'md',
      isDesktop: deviceSize === 'lg',
      isPortrait: height > width,
      isLandscape: width > height,
      hasNotch: platform.isIOS && width >= 375,
      supportsHover: window.matchMedia('(hover: hover)').matches,
      ...platform,
      ...getSafeAreaValues(),
    });
  }, []);

  useEffect(() => {
    // Update device info on resize and orientation change
    const handleResize = () => updateDeviceInfo();
    const handleOrientationChange = () => {
      // Add slight delay for orientation change to complete
      setTimeout(updateDeviceInfo, 100);
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    
    // Listen for safe area changes
    const mediaQuery = window.matchMedia('(orientation: portrait)');
    mediaQuery.addEventListener('change', updateDeviceInfo);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      mediaQuery.removeEventListener('change', updateDeviceInfo);
    };
  }, [updateDeviceInfo]);

  return deviceInfo;
};

// Hook for virtual keyboard detection
export const useVirtualKeyboard = () => {
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [viewportHeight, setViewportHeight] = useState(0);

  useEffect(() => {
    // Update CSS custom property for real-time height adjustments
    const updateCSSVars = (height: number, availableHeight: number) => {
      document.documentElement.style.setProperty('--keyboard-height', `${height}px`);
      document.documentElement.style.setProperty('--available-height', `${availableHeight}px`);
    };

    const initialHeight = window.visualViewport?.height || window.innerHeight;
    setViewportHeight(initialHeight);
    updateCSSVars(0, initialHeight);
    
    const handleViewportChange = () => {
      if (window.visualViewport) {
        const currentHeight = window.visualViewport.height;
        const heightDifference = initialHeight - currentHeight;
        
        // More precise keyboard detection with lower threshold for better responsiveness
        const keyboardOpen = heightDifference > 120; // Fixed threshold for more consistent behavior
        const finalKeyboardHeight = keyboardOpen ? heightDifference : 0;
        
        setIsKeyboardOpen(keyboardOpen);
        setKeyboardHeight(finalKeyboardHeight);
        setViewportHeight(currentHeight);
        updateCSSVars(finalKeyboardHeight, currentHeight);
      }
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleViewportChange);
      // Also listen for scroll events to handle iOS Safari address bar
      window.visualViewport.addEventListener('scroll', handleViewportChange);
      
      return () => {
        window.visualViewport?.removeEventListener('resize', handleViewportChange);
        window.visualViewport?.removeEventListener('scroll', handleViewportChange);
      };
    } else {
      // Enhanced fallback for older browsers
      const handleResize = () => {
        const currentHeight = window.innerHeight;
        const heightDifference = initialHeight - currentHeight;
        const keyboardOpen = heightDifference > 120; // Same threshold as visual viewport
        const finalKeyboardHeight = keyboardOpen ? heightDifference : 0;
        
        setIsKeyboardOpen(keyboardOpen);
        setKeyboardHeight(finalKeyboardHeight);
        setViewportHeight(currentHeight);
        updateCSSVars(finalKeyboardHeight, currentHeight);
      };

      window.addEventListener('resize', handleResize);
      return () => window.removeEventListener('resize', handleResize);
    }
  }, []);

  return { isKeyboardOpen, keyboardHeight, viewportHeight };
};