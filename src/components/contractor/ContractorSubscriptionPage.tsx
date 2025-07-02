
import SubscriptionManagement from './subscription/SubscriptionManagement';

const ContractorSubscriptionPage = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6" dir="rtl">
      {/* Header */}
      <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-4 sm:p-6 border border-blue-100">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-blue-600 p-3 rounded-xl">
            <i className="fas fa-credit-card text-white text-xl sm:text-2xl"></i>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">ניהול מנוי</h1>
            <p className="text-gray-600 mt-1 text-sm sm:text-base">נהל את המנוי, התשלומים והחיובים שלך</p>
          </div>
        </div>
      </div>
      
      <SubscriptionManagement />
    </div>
  );
};

export default ContractorSubscriptionPage;
