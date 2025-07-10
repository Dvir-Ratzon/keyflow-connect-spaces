
import { useState, useEffect } from 'react';

interface DeviceInfo {
  deviceType: 'iOS' | 'Android' | 'Desktop';
  screenHeight: number;
  availableHeight: number;
  isKeyboardOpen: boolean;
  isMobile: boolean;
}

export const useDeviceInfo = (): DeviceInfo => {
  const [deviceInfo, setDeviceInfo] = useState<DeviceInfo>({
    deviceType: 'Desktop',
    screenHeight: window.innerHeight,
    availableHeight: window.innerHeight,
    isKeyboardOpen: false,
    isMobile: false
  });

  useEffect(() => {
    const detectDevice = (): 'iOS' | 'Android' | 'Desktop' => {
      const userAgent = navigator.userAgent;
      if (/iPad|iPhone|iPod/.test(userAgent)) return 'iOS';
      if (/Android/.test(userAgent)) return 'Android';
      return 'Desktop';
    };

    const calculateHeights = () => {
      const deviceType = detectDevice();
      const isMobile = deviceType !== 'Desktop';
      
      // השתמש ב-visualViewport אם זמין (מדויק יותר למובייל)
      const availableHeight = window.visualViewport?.height || window.innerHeight;
      const screenHeight = window.screen?.height || window.innerHeight;
      
      // זיהוי מקלדת פתוחה (בעיקר ב-iOS ו-Android)
      const isKeyboardOpen = isMobile && availableHeight < screenHeight * 0.75;

      setDeviceInfo({
        deviceType,
        screenHeight,
        availableHeight,
        isKeyboardOpen,
        isMobile
      });
    };

    // חישוב ראשוני
    calculateHeights();

    // מעקב אחרי שינויים
    const handleResize = () => calculateHeights();
    const handleVisualViewportChange = () => calculateHeights();

    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', handleResize);
    
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleVisualViewportChange);
    }

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', handleVisualViewportChange);
      }
    };
  }, []);

  return deviceInfo;
};
