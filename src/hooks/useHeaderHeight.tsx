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
    const calculateDimensions = () => {
      if (!headerRef.current || dimensions.isReady) return;

      const headerHeight = headerRef.current.offsetHeight;
      const viewportHeight = window.innerHeight;
      const availableChatHeight = viewportHeight - headerHeight;

      setDimensions({
        headerHeight,
        availableChatHeight,
        isReady: true
      });
    };

    // Calculate once after DOM is ready
    const initialTimer = setTimeout(calculateDimensions, 200);

    return () => {
      clearTimeout(initialTimer);
    };
  }, [dimensions.isReady]);

  return { dimensions, headerRef };
}