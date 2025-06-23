
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { KeyRound } from 'lucide-react';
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
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md">
        <div className="text-center pt-6 pb-4">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-lg">
              <KeyRound className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">KeyFlow</h1>
          <p className="text-sm text-gray-600 mt-2">
            מערכת ניהול נכסים לקבלנים ודיירים
          </p>
        </div>
        
        <CardContent>
          <ContractorSignupForm 
            onSubmit={onSignupSubmit}
            loading={loading || isSubmitting}
            error={error}
          />
          
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              כבר רשום? 
              <Link 
                to="/login-contractor" 
                className="text-blue-600 hover:text-blue-500 underline mr-1"
              >
                התחבר כאן
              </Link>
            </p>
            <p className="text-sm text-gray-600">
              דייר? 
              <Link 
                to="/auth" 
                className="text-blue-600 hover:text-blue-500 underline mr-1"
              >
                לחץ כאן להרשמה
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorSignup;
