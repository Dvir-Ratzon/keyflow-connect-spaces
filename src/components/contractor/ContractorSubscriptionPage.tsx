
import SubscriptionManagement from './subscription/SubscriptionManagement';

const ContractorSubscriptionPage = () => {
  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">ניהול מנוי</h1>
        <p className="text-gray-600 mt-2">נהל את המנוי, התשלומים והחיובים שלך</p>
      </div>
      
      <SubscriptionManagement />
    </div>
  );
};

export default ContractorSubscriptionPage;
