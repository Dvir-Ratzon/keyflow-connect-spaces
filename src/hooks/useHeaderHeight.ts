
import { useState, useEffect, RefObject } from 'react';

export const useHeaderHeight = (headerRef?: RefObject<HTMLElement>) => {
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const calculateHeaderHeight = () => {
      let totalHeight = 0;

      // חישוב גובה ה-header אם הוא קיים
      if (headerRef?.current) {
        totalHeight += headerRef.current.offsetHeight;
      } else {
        // חיפוש אוטומטי של header elements
        const headerElements = document.querySelectorAll('header, [class*="header"], [class*="welcome"]');
        headerElements.forEach(element => {
          if (element instanceof HTMLElement) {
            totalHeight += element.offsetHeight;
          }
        });
      }

      // הוספת padding/margin נוספים
      const additionalSpacing = 16; // 1rem padding
      setHeaderHeight(totalHeight + additionalSpacing);
    };

    // חישוב ראשוני
    const timer = setTimeout(calculateHeaderHeight, 100);

    // מעקב אחרי שינויים בגודל
    const resizeObserver = new ResizeObserver(calculateHeaderHeight);
    
    if (headerRef?.current) {
      resizeObserver.observe(headerRef.current);
    } else {
      // צפייה בכל ה-header elements
      const headerElements = document.querySelectorAll('header, [class*="header"], [class*="welcome"]');
      headerElements.forEach(element => {
        resizeObserver.observe(element);
      });
    }

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
    };
  }, [headerRef]);

  return headerHeight;
};
