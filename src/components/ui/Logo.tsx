
import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

const Logo: React.FC<LogoProps> = ({ size = 40, className = '' }) => {
  return (
    <img 
      src="/lovable-uploads/cde6fc42-6382-4b68-bcde-1bb5e0297320.png"
      alt="KeyFlow Logo"
      width={size}
      height={size}
      className={`object-contain ${className}`}
    />
  );
};

export default Logo;
