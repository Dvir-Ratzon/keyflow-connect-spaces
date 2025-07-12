
interface TenantLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const TenantLogo = ({ size = 'md', className = '' }: TenantLogoProps) => {
  const sizeClasses = {
    sm: 'h-16 w-auto',
    md: 'h-24 w-auto', 
    lg: 'h-32 w-auto'
  };

  const handleImageError = () => {
    console.error('Tenant logo failed to load, showing fallback');
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/lovable-uploads/899ea6ea-648b-41f3-869c-680d2949c294.png"
        alt="Keyflow Logo"
        className={`${sizeClasses[size]} object-contain`}
        loading="eager"
        onError={handleImageError}
        style={{ maxWidth: '200px' }}
      />
    </div>
  );
};
