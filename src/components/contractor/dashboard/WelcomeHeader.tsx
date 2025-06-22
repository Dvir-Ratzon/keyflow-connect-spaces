
// Welcome header component for contractor dashboard
interface WelcomeHeaderProps {
  contractorName?: string;
  isLoading?: boolean;
}

const WelcomeHeader = ({ contractorName, isLoading }: WelcomeHeaderProps) => {
  if (isLoading) {
    return (
      <div className="text-right mb-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-2"></div>
          <div className="h-6 bg-gray-200 rounded w-96"></div>
        </div>
      </div>
    );
  }

  const firstName = contractorName?.split(' ')[0] || 'קבלן';

  return (
    <div className="text-right mb-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-2">
        שלום {firstName}, הנה מבט מהיר על הפרויקטים שלך
      </h1>
      <p className="text-gray-600">
        כאן תוכל לנהל את כל הפרויקטים, הדיירים וקריאות השירות שלך במקום אחד
      </p>
    </div>
  );
};

export default WelcomeHeader;
