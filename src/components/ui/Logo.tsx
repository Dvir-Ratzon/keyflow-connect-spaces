
import { useState } from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Logo = ({ size = 'md', className = '' }: LogoProps) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'h-12 w-auto',
    md: 'h-16 w-auto', 
    lg: 'h-20 w-auto'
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
        src="https://5e763dde-5f21-4b8a-966d-5820298bf0da.lovableproject.com/lovable-uploads/becc4534-f22f-4afe-b7c7-a8d4355479ac.png"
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
