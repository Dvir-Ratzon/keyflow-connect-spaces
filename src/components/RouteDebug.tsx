
import { useLocation } from 'react-router-dom';

export const RouteDebug = () => {
  const location = useLocation();
  
  console.log('🔥 RouteDebug - Current location:', location);
  
  return (
    <div style={{ 
      position: 'fixed', 
      top: 0, 
      left: 0, 
      background: 'red', 
      color: 'white', 
      padding: '10px',
      zIndex: 9999,
      fontSize: '12px'
    }}>
      Route: {location.pathname}
    </div>
  );
};
