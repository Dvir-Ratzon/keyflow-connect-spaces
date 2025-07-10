
import { useState, useEffect } from 'react';

interface DeviceInfo {
  type: 'iPhone' | 'Samsung' | 'Xiaomi' | 'iPad' | 'Android' | 'Desktop' | 'Unknown';
  model: string;
  hasNotch: boolean;
  hasSafeArea: boolean;
  statusBarHeight: number;
  homeIndicatorHeight: number;
  isLandscape: boolean;
  screenWidth: number;
  screenHeight: number;
  viewportWidth: number;
  viewportHeight: number;
  devicePixelRatio: number;
}

// Define getDeviceInfo function FIRST, before using it in useState
const getDeviceInfo = (): DeviceInfo => {
  // Server-side rendering check
  if (typeof window === 'undefined') {
    return {
      type: 'Unknown',
      model: 'Unknown',
      hasNotch: false,
      hasSafeArea: false,
      statusBarHeight: 0,
      homeIndicatorHeight: 0,
      isLandscape: false,
      screenWidth: 0,
      screenHeight: 0,
      viewportWidth: 0,
      viewportHeight: 0,
      devicePixelRatio: 1,
    };
  }

  const userAgent = navigator.userAgent;
  const isLandscape = window.innerWidth > window.innerHeight;
  const screenWidth = window.screen.width;
  const screenHeight = window.screen.height;
  
  // Properly handle viewport dimensions
  let viewportWidth: number;
  let viewportHeight: number;
  
  if (window.visualViewport) {
    viewportWidth = window.visualViewport.width;
    viewportHeight = window.visualViewport.height;
  } else {
    viewportWidth = window.innerWidth;
    viewportHeight = window.innerHeight;
  }
  
  const devicePixelRatio = window.devicePixelRatio || 1;

  let type: DeviceInfo['type'] = 'Unknown';
  let model = 'Unknown';
  let hasNotch = false;
  let hasSafeArea = false;
  let statusBarHeight = 0;
  let homeIndicatorHeight = 0;

  // Enhanced iPhone detection
  if (/iPhone/i.test(userAgent)) {
    type = 'iPhone';
    
    // More precise iPhone model detection
    const screenSize = Math.max(screenWidth, screenHeight);
    const screenMin = Math.min(screenWidth, screenHeight);
    
    if (screenSize === 932 && screenMin === 430) { // iPhone 14 Pro Max, 15 Pro Max
      model = 'iPhone Pro Max';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 54;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else if (screenSize === 926 && screenMin === 428) { // iPhone 14 Plus, 15 Plus
      model = 'iPhone Plus';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 47;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else if (screenSize === 852 && screenMin === 393) { // iPhone 14, 15
      model = 'iPhone Standard';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 47;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else if (screenSize === 844 && screenMin === 390) { // iPhone 12/13 Pro
      model = 'iPhone Pro';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 47;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else if (screenSize === 812 && screenMin === 375) { // iPhone X, XS, 11 Pro
      model = 'iPhone X Series';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 44;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else if (screenSize === 896) { // iPhone XR, 11, XS Max, 11 Pro Max
      model = 'iPhone XR/11 Series';
      hasNotch = true;
      hasSafeArea = true;
      statusBarHeight = isLandscape ? 0 : 44;
      homeIndicatorHeight = isLandscape ? 21 : 34;
    } else {
      model = 'iPhone Legacy';
      statusBarHeight = isLandscape ? 0 : 20;
    }
  } else if (/iPad/i.test(userAgent)) {
    type = 'iPad';
    model = 'iPad';
    statusBarHeight = isLandscape ? 0 : 24;
    hasSafeArea = true;
    homeIndicatorHeight = isLandscape ? 0 : 20;
  } else if (/Samsung/i.test(userAgent) || /SM-/i.test(userAgent)) {
    type = 'Samsung';
    model = 'Galaxy Series';
    statusBarHeight = isLandscape ? 0 : 24;
    hasSafeArea = true;
    homeIndicatorHeight = isLandscape ? 0 : 20;
  } else if (/Xiaomi/i.test(userAgent) || /Mi /i.test(userAgent)) {
    type = 'Xiaomi';
    model = 'Mi Series';
    statusBarHeight = isLandscape ? 0 : 24;
    hasSafeArea = true;
    homeIndicatorHeight = isLandscape ? 0 : 20;
  } else if (/Android/i.test(userAgent)) {
    type = 'Android';
    model = 'Android Device';
    statusBarHeight = isLandscape ? 0 : 24;
    hasSafeArea = true;
    homeIndicatorHeight = isLandscape ? 0 : 20;
  } else if (!/Mobi/i.test(userAgent)) {
    type = 'Desktop';
    model = 'Desktop';
  }

  return {
    type,
    model,
    hasNotch,
    hasSafeArea,
    statusBarHeight,
    homeIndicatorHeight,
    isLandscape,
    screenWidth,
    screenHeight,
    viewportWidth,
    viewportHeight,
    devicePixelRatio,
  };
};

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => {
    // Safe initialization - function is now defined above
    try {
      return getDeviceInfo();
    } catch (error) {
      console.warn('Error getting device info, using defaults:', error);
      return {
        type: 'Unknown',
        model: 'Unknown',
        hasNotch: false,
        hasSafeArea: false,
        statusBarHeight: 0,
        homeIndicatorHeight: 0,
        isLandscape: false,
        screenWidth: 0,
        screenHeight: 0,
        viewportWidth: 0,
        viewportHeight: 0,
        devicePixelRatio: 1,
      };
    }
  });

  useEffect(() => {
    let debounceTimer: NodeJS.Timeout;

    const handleOrientationChange = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        try {
          setDeviceInfo(getDeviceInfo());
        } catch (error) {
          console.warn('Error updating device info on orientation change:', error);
        }
      }, 150);
    };

    const handleResize = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        try {
          setDeviceInfo(getDeviceInfo());
        } catch (error) {
          console.warn('Error updating device info on resize:', error);
        }
      }, 50);
    };

    const handleVisualViewportChange = () => {
      clearTimeout(debounceTimer);
      debounceTimer = setTimeout(() => {
        try {
          setDeviceInfo(getDeviceInfo());
        } catch (error) {
          console.warn('Error updating device info on viewport change:', error);
        }
      }, 100);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleOrientationChange, { passive: true });
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleVisualViewportChange, { passive: true });
    }

    return () => {
      clearTimeout(debounceTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
      
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleVisualViewportChange);
      }
    };
  }, []);

  return deviceInfo;
};
