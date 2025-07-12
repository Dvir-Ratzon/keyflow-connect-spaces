import { useState } from 'react';

interface TenantLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TenantLogo = ({ size = 'md', className = '' }: TenantLogoProps) => {
  const [imageError, setImageError] = useState(false);

  const sizeClasses = {
    sm: 'h-16 w-auto',
    md: 'h-24 w-auto', 
    lg: 'h-32 w-auto'
  };

  const handleImageError = () => {
    console.error('Tenant logo failed to load, showing fallback');
    setImageError(true);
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
        src="https://vjxdmgcwnregxcfrlqaf.supabase.co/storage/v1/object/public/company-logos/logo.png"
        alt="Keyflow Logo"
        className={`${sizeClasses[size]} object-contain`}
        loading="eager"
        onError={handleImageError}
        style={{ maxWidth: '200px' }}
      />
    </div>
  );
};