
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent } from '@/components/ui/card';
import { KeyRound } from 'lucide-react';
import { useAuthForm } from '@/hooks/useAuthForm';
import { ContractorLoginForm } from '@/components/forms/ContractorLoginForm';

const ContractorLogin = () => {
  const { loading } = useAuth();
  const { error, isSubmitting, handleLogin, clearError } = useAuthForm();

  const onLoginSubmit = async (data: { email: string; password: string }) => {
    await handleLogin(data);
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
          <ContractorLoginForm 
            onSubmit={onLoginSubmit}
            loading={loading || isSubmitting}
            error={error}
          />
          
          <div className="mt-6 text-center space-y-2">
            <p className="text-sm text-gray-600">
              עדיין לא רשום? 
              <Link 
                to="/signup-contractor" 
                className="text-blue-600 hover:text-blue-500 underline mr-1"
              >
                הרשם כאן
              </Link>
            </p>
            <p className="text-sm text-gray-600">
              דייר? 
              <Link 
                to="/auth" 
                className="text-blue-600 hover:text-blue-500 underline mr-1"
              >
                לחץ כאן להתחברות
              </Link>
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ContractorLogin;
