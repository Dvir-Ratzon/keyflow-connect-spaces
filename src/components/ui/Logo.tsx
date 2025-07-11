
import { useState } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Logo = ({ size = 'md', className = '' }: LogoProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'h-16 w-auto',
    md: 'h-24 w-auto', 
    lg: 'h-32 w-auto'
  };

  const handleImageLoad = () => {
    console.log('Logo loaded successfully');
    setImageLoaded(true);
    setImageError(false);
  };

  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.error('Logo failed to load, trying alternative approach');
    setImageError(true);
    setImageLoaded(false);
  };

  // If image failed to load, show text fallback
  if (imageError) {
    return (
      <div className={`flex items-center justify-center ${className}`}>
        <div className={`${sizeClasses[size]} flex items-center justify-center bg-green-500 text-white font-bold rounded-lg px-4`}>
          <span className="text-2xl">KeyFlow</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/lovable-uploads/105217db-e0d9-4c40-b829-b5ca79f1c901.png"
        alt="Keyflow Logo"
        className={`${sizeClasses[size]} object-contain transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={handleImageLoad}
        onError={handleImageError}
        style={{ maxWidth: '200px' }}
      />
      {!imageLoaded && !imageError && (
        <div className={`${sizeClasses[size]} flex items-center justify-center animate-pulse bg-gray-200 rounded`}>
          <span className="text-gray-400">טוען...</span>
        </div>
      )}
    </div>
  );
};
