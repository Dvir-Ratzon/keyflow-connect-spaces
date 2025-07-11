
interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const Logo = ({ size = 'md', className = '' }: LogoProps) => {
  const sizeClasses = {
    sm: 'h-12 w-auto',
    md: 'h-16 w-auto', 
    lg: 'h-20 w-auto'
  };

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img
        src="/lovable-uploads/becc4534-f22f-4afe-b7c7-a8d4355479ac.png"
        alt="Keyflow Logo"
        className={`${sizeClasses[size]} object-contain`}
        onError={(e) => {
          console.error('Logo failed to load:', e);
          // Fallback to text if image fails to load
          e.currentTarget.style.display = 'none';
        }}
        onLoad={() => {
          console.log('Logo loaded successfully');
        }}
      />
    </div>
  );
};
