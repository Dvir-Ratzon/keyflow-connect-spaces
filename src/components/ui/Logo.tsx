
interface LogoProps {
  className?: string;
}

export const Logo = ({ className = "" }: LogoProps) => {
  return (
    <div className={`flex items-center justify-center ${className}`}>
      <img 
        src="https://vjxdmgcwnregxcfrlqaf.supabase.co/storage/v1/object/public/company-logos/fc2b6fd4-d9d7-4817-a97c-bee9b915f892.png" 
        alt="Keyflow Logo" 
        className="h-32 w-auto object-contain bg-white rounded-full p-4 shadow-lg"
      />
    </div>
  );
};
