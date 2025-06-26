
import React from 'react';

interface ServiceRequestStatsProps {
  contractorName: string;
  stats: {
    total: number;
    pending: number;
    inProgress: number;
    urgent: number;
  };
}

const ServiceRequestStats: React.FC<ServiceRequestStatsProps> = ({
  contractorName,
  stats
}) => {
  return (
    <div className="mb-8">
      <div className="bg-white rounded-2xl shadow-xl p-8 border-2 border-blue-100">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              ניהול בקשות שירות
            </h1>
            <p className="text-gray-600 text-lg">
              שלום <span className="font-semibold text-blue-600">{contractorName}</span>, כאן תוכל לנהל את כל בקשות השירות מהדיירים
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm">סה״כ בקשות</div>
              </div>
              <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                <div className="text-2xl font-bold">{stats.pending}</div>
                <div className="text-sm">ממתינות</div>
              </div>
              <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white px-6 py-4 rounded-xl text-center shadow-lg">
                <div className="text-2xl font-bold">{stats.inProgress}</div>
                <div className="text-sm">בטיפול</div>
              </div>
              <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-4 rounded-xl text-center shadow-lg animate-pulse">
                <div className="text-2xl font-bold">{stats.urgent}</div>
                <div className="text-sm">דחופות</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceRequestStats;
