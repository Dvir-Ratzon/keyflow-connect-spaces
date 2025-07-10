import { useState, useEffect, useRef } from 'react';

interface HeaderDimensions {
  headerHeight: number;
  availableChatHeight: number;
  isReady: boolean;
}

export function useHeaderHeight() {
  const [dimensions, setDimensions] = useState<HeaderDimensions>({
    headerHeight: 0,
    availableChatHeight: 0,
    isReady: false
  });
  
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateDimensions = () => {
      if (!headerRef.current) return;

      const headerHeight = headerRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;
      const availableChatHeight = viewportHeight - headerHeight;

      setDimensions({
        headerHeight,
        availableChatHeight,
        isReady: true
      });
    };

    // Initial measurement after small delay to ensure DOM is ready
    const initialTimer = setTimeout(updateDimensions, 100);

    // Observer for header size changes
    const resizeObserver = new ResizeObserver(updateDimensions);
    
    if (headerRef.current) {
      resizeObserver.observe(headerRef.current);
    }

    // Window resize listener
    window.addEventListener('resize', updateDimensions);
    window.addEventListener('orientationchange', () => {
      // Extra delay for orientation change to ensure proper measurement
      setTimeout(updateDimensions, 200);
    });

    return () => {
      clearTimeout(initialTimer);
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateDimensions);
      window.removeEventListener('orientationchange', updateDimensions);
    };
  }, []);

  return { dimensions, headerRef };
}