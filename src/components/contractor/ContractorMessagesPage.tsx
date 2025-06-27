import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const ContractorMessagesPage: React.FC = () => {
  return (
    <div className="container mx-auto py-8" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-blue-700">הודעות</h1>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 ml-2" />
          הודעה חדשה
        </Button>
      </div>

      {/* Filters and search */}
      <div className="flex flex-wrap gap-3 mb-4">
        {/* Placeholders for filters: project, status, date, recipient */}
        <input className="input input-bordered w-48" placeholder="חיפוש הודעות..." />
        <select className="input input-bordered w-40">
          <option>כל הפרויקטים</option>
        </select>
        <select className="input input-bordered w-32">
          <option>כל הסטטוסים</option>
        </select>
        <input type="date" className="input input-bordered w-36" />
      </div>

      {/* Table for desktop/tablet, cards for mobile */}
      <div className="hidden md:block">
        <table className="min-w-full bg-white border rounded-lg overflow-hidden">
          <thead>
            <tr className="bg-gray-50 text-gray-700 text-right">
              <th className="p-3">כותרת</th>
              <th className="p-3">תוכן</th>
              <th className="p-3">תאריך שליחה</th>
              <th className="p-3">קהל יעד</th>
              <th className="p-3">סטטוס קריאה</th>
              <th className="p-3">פעולות</th>
            </tr>
          </thead>
          <tbody>
            {/* Placeholder rows */}
            <tr>
              <td className="p-3">עדכון תחזוקה</td>
              <td className="p-3">הודעה על עבודות תחזוקה בפרויקט...</td>
              <td className="p-3">2024-07-01</td>
              <td className="p-3">כל הדיירים בפרויקט</td>
              <td className="p-3">3/10 קראו</td>
              <td className="p-3 flex gap-2">
                <Button size="sm" variant="outline">צפייה</Button>
                <Button size="sm" variant="outline">מחיקה</Button>
                <Button size="sm" variant="outline">שלח מחדש</Button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Cards for mobile */}
      <div className="md:hidden space-y-4">
        <div className="bg-white rounded-lg shadow p-4 flex flex-col gap-2">
          <div className="flex justify-between items-center">
            <span className="font-bold text-blue-700">עדכון תחזוקה</span>
            <span className="text-xs text-gray-500">2024-07-01</span>
          </div>
          <div className="text-gray-700">הודעה על עבודות תחזוקה בפרויקט...</div>
          <div className="text-xs text-gray-500">כל הדיירים בפרויקט</div>
          <div className="flex gap-2 mt-2">
            <Button size="sm" variant="outline">צפייה</Button>
            <Button size="sm" variant="outline">מחיקה</Button>
            <Button size="sm" variant="outline">שלח מחדש</Button>
          </div>
        </div>
      </div>

      {/* Modal for message details (placeholder) */}
      {/* <MessageDetailsModal ... /> */}
    </div>
  );
};

export default ContractorMessagesPage; 