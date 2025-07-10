
import { useState, useEffect } from 'react';

interface DeviceInfo {
  type: 'iPhone' | 'Samsung' | 'Xiaomi' | 'iPad' | 'Android' | 'Desktop' | 'Unknown';
  model: string;
  hasNotch: boolean;
  hasSafeArea: boolean;
  statusBarHeight: number;
  homeIndicatorHeight: number;
  isLandscape: boolean;
}

export const useDeviceDetection = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>(() => {
    if (typeof window === 'undefined') {
      return {
        type: 'Unknown',
        model: 'Unknown',
        hasNotch: false,
        hasSafeArea: false,
        statusBarHeight: 0,
        homeIndicatorHeight: 0,
        isLandscape: false,
      };
    }

    const userAgent = navigator.userAgent;
    const viewport = window.visualViewport || window;
    const isLandscape = window.innerWidth > window.innerHeight;

    // Detect device type and model
    let type: DeviceInfo['type'] = 'Unknown';
    let model = 'Unknown';
    let hasNotch = false;
    let hasSafeArea = false;
    let statusBarHeight = 0;
    let homeIndicatorHeight = 0;

    if (/iPhone/i.test(userAgent)) {
      type = 'iPhone';
      // iPhone detection with notch support
      const screenHeight = window.screen.height;
      const screenWidth = window.screen.width;
      
      if (screenHeight === 926 || screenHeight === 844) { // iPhone 14 Pro Max, 14 Pro, 13 Pro Max, 13 Pro, 12 Pro Max, 12 Pro
        model = 'iPhone Pro';
        hasNotch = true;
        hasSafeArea = true;
        statusBarHeight = 47;
        homeIndicatorHeight = 34;
      } else if (screenHeight === 852 || screenHeight === 780) { // iPhone 14 Plus, 14, 13, 12
        model = 'iPhone Standard';
        hasNotch = true;
        hasSafeArea = true;
        statusBarHeight = 47;
        homeIndicatorHeight = 34;
      } else if (screenHeight === 812) { // iPhone X, XS, 11 Pro
        model = 'iPhone X Series';
        hasNotch = true;
        hasSafeArea = true;
        statusBarHeight = 44;
        homeIndicatorHeight = 34;
      } else {
        model = 'iPhone Classic';
        statusBarHeight = 20;
      }
    } else if (/iPad/i.test(userAgent)) {
      type = 'iPad';
      model = 'iPad';
      statusBarHeight = 24;
      hasSafeArea = true;
    } else if (/Samsung/i.test(userAgent) || /SM-/i.test(userAgent)) {
      type = 'Samsung';
      model = 'Galaxy Series';
      statusBarHeight = 24;
      hasSafeArea = true;
    } else if (/Xiaomi/i.test(userAgent) || /Mi /i.test(userAgent)) {
      type = 'Xiaomi';
      model = 'Mi Series';
      statusBarHeight = 24;
      hasSafeArea = true;
    } else if (/Android/i.test(userAgent)) {
      type = 'Android';
      model = 'Android Device';
      statusBarHeight = 24;
      hasSafeArea = true;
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
    };
  });

  useEffect(() => {
    const handleOrientationChange = () => {
      const isLandscape = window.innerWidth > window.innerHeight;
      setDeviceInfo(prev => ({ ...prev, isLandscape }));
    };

    const handleResize = () => {
      handleOrientationChange();
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleOrientationChange);
    
    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleOrientationChange);
    };
  }, []);

  return deviceInfo;
};
