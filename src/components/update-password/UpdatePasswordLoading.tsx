
import { Spinner } from '@/components/ui/spinner';

export const UpdatePasswordLoading = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md text-center">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <Spinner size="lg" className="mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">טוען...</h2>
          <p className="text-gray-600">
            מאמת את הקישור לעדכון הסיסמה
          </p>
        </div>
      </div>
    </div>
  );
};
