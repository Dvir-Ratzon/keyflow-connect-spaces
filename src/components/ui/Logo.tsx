
interface LogoProps {
  size?: number;
  className?: string;
}

export const Logo = ({ size = 40, className = "" }: LogoProps) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background circle with gradient */}
      <defs>
        <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4F46E5" />
          <stop offset="100%" stopColor="#06B6D4" />
        </linearGradient>
      </defs>
      
      {/* Key icon with flow lines */}
      <g transform="translate(8, 10)">
        {/* Key head (circle) */}
        <circle cx="6" cy="6" r="4" fill="white" fillOpacity="0.9" />
        <circle cx="6" cy="6" r="2" fill="url(#logoGradient)" />
        
        {/* Key shaft */}
        <rect x="10" y="5" width="8" height="2" fill="white" fillOpacity="0.9" />
        
        {/* Key teeth */}
        <rect x="16" y="3" width="2" height="2" fill="white" fillOpacity="0.9" />
        <rect x="18" y="5" width="2" height="2" fill="white" fillOpacity="0.9" />
        
        {/* Flow lines */}
        <path 
          d="M20 6 L24 6" 
          stroke="white" 
          strokeWidth="1.5" 
          strokeOpacity="0.8"
          strokeLinecap="round"
        />
        <path 
          d="M22 4 L24 6 L22 8" 
          stroke="white" 
          strokeWidth="1.5" 
          strokeOpacity="0.8"
          strokeLinecap="round"
          fill="none"
        />
      </g>
      
      {/* Text "KF" for KeyFlow */}
      <text 
        x="20" 
        y="32" 
        textAnchor="middle" 
        className="text-[8px] font-bold" 
        fill="white"
        fillOpacity="0.9"
      >
        KF
      </text>
    </svg>
  );
};
