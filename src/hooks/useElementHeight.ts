
import { useState, useEffect, RefObject } from 'react';

export const useElementHeight = (ref: RefObject<HTMLElement>) => {
  const [height, setHeight] = useState(0);

  useEffect(() => {
    const updateHeight = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        setHeight(rect.height);
      }
    };

    // Initial measurement
    updateHeight();

    // Create ResizeObserver to watch for changes
    const resizeObserver = new ResizeObserver(updateHeight);
    
    if (ref.current) {
      resizeObserver.observe(ref.current);
    }

    // Also listen to window resize as backup
    window.addEventListener('resize', updateHeight);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updateHeight);
    };
  }, [ref]);

  return height;
};
