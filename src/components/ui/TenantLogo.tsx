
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
        src="/lovable-uploads/9ff83b86-f348-4b6d-bdd5-8235db464509.png"
        alt="Keyflow Logo"
        className={`${sizeClasses[size]} object-contain`}
        loading="eager"
        onError={handleImageError}
        style={{ maxWidth: '200px' }}
      />
    </div>
  );
};
