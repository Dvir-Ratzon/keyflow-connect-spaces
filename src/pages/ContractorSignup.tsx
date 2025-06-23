
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { Wrench } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { ContractorSignupForm } from '@/components/forms/ContractorSignupForm';

const ContractorSignup = () => {
  const { loading } = useAuth();
  const { error, isSubmitting, handleSignup, clearError } = useAuthForm();

  const onSignupSubmit = async (data: {
    email: string;
    password: string;
    fullName: string;
    phone?: string;
    role: 'contractor';
  }) => {
    const result = await handleSignup(data);
    // Contractor signup will redirect after email confirmation
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-4" dir="rtl">
      <div className="w-full max-w-md">
        {/* Header with logo and title */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-6">
            <div className="bg-blue-500 p-4 rounded-2xl shadow-lg">
              <Wrench className="h-10 w-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">כניסה למערכת</h1>
          <p className="text-gray-600">קבלנים</p>
          <p className="text-sm text-gray-500 mt-1">
            התחבר לחשבון הקבלן שלך
          </p>
        </div>
        
        <Card className="shadow-xl border-0 bg-white">
          <CardContent className="p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-2 text-center">הרשמה</h2>
              <p className="text-sm text-gray-600 text-center">צור חשבון חדש במערכת</p>
            </div>

            <ContractorSignupForm 
              onSubmit={onSignupSubmit}
              loading={loading || isSubmitting}
              error={error}
            />
            
            <div className="mt-8 text-center space-y-3">
              <p className="text-sm text-gray-600">
                כבר יש לך חשבון? 
                <Link 
                  to="/login-contractor" 
                  className="text-blue-600 hover:text-blue-500 underline mr-1 font-medium"
                >
                  התחבר כאן
                </Link>
              </p>
              <p className="text-sm text-gray-600">
                דייר? 
                <Link 
                  to="/auth" 
                  className="text-green-600 hover:text-green-500 underline mr-1 font-medium"
                >
                  לחץ כאן להרשמה
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ContractorSignup;
