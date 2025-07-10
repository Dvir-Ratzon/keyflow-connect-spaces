
import { useState, useEffect } from 'react';

export const useViewportHeight = () => {
  const [viewportHeight, setViewportHeight] = useState(() => {
    // Use visual viewport if available (better for mobile), otherwise fallback to window height
    if (typeof window !== 'undefined') {
      return window.visualViewport?.height || window.innerHeight;
    }
    return 0;
  });

  useEffect(() => {
    const updateHeight = () => {
      // Use visual viewport API for accurate mobile viewport height
      const height = window.visualViewport?.height || window.innerHeight;
      setViewportHeight(height);
    };

    // Listen to visual viewport changes (handles virtual keyboard)
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', updateHeight);
    } else {
      // Fallback for browsers without visual viewport support
      window.addEventListener('resize', updateHeight);
    }

    // Also listen to orientation changes
    window.addEventListener('orientationchange', () => {
      // Small delay to ensure the viewport has adjusted
      setTimeout(updateHeight, 100);
    });

    return () => {
      if (window.visualViewport) {
        window.visualViewport.removeEventListener('resize', updateHeight);
      } else {
        window.removeEventListener('resize', updateHeight);
      }
      window.removeEventListener('orientationchange', updateHeight);
    };
  }, []);

  return viewportHeight;
};
