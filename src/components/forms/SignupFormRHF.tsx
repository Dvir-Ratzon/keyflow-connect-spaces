import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { toast } from 'sonner';
import { useEnhancedTenantRegistration } from '@/hooks/useEnhancedTenantRegistration';
import { ProjectCodeField } from './signup/ProjectCodeField';
import { RegistrationProgress } from './signup/RegistrationProgress';
import { authLogger } from '@/utils/logger';

const signupSchema = z.object({
  fullName: z.string().min(1, 'נא למלא את השם המלא'),
  email: z.string().email('נא להזין כתובת אימייל תקינה'),
  phone: z.string().regex(/^[0-9]{9,10}$/, 'נא להזין מספר טלפון תקין'),
  password: z.string().min(6, 'הסיסמה חייבת להכיל לפחות 6 תווים'),
  projectCode: z.string().min(1, 'נא להזין קוד פרויקט'),
});

type SignupFormData = z.infer<typeof signupSchema>;

interface SignupFormRHFProps {
  onSubmit: (data: {
    email: string;
    password: string;
    fullName: string;
    role: 'contractor' | 'tenant';
    projectCode?: string;
    unitNumber?: string;
    phone?: string;
  }) => Promise<{ error: any; switchToLogin?: boolean; autoLoggedIn?: boolean }>;
  loading: boolean;
  error: string;
}

export const SignupFormRHF = React.memo(({ onSubmit, loading, error }: SignupFormRHFProps) => {
  const navigate = useNavigate();
  const { registerTenant, isRegistering, getProgress } = useEnhancedTenantRegistration();
  const [codeValidated, setCodeValidated] = React.useState(false);
  const [codeError, setCodeError] = React.useState('');

  const form = useForm<SignupFormData>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      password: '',
      projectCode: '',
    },
  });

  const handleProjectCodeValidation = (isValid: boolean, errorMsg: string) => {
    setCodeValidated(isValid);
    setCodeError(errorMsg);
  };

  const onFormSubmit = async (data: SignupFormData) => {
    if (!codeValidated || codeError) {
      toast.error('נא לוודא שקוד הפרויקט תקין');
      return;
    }

    authLogger.info('Starting registration', {
      email: data.email.trim(),
      fullName: data.fullName.trim(),
      projectCode: data.projectCode.toUpperCase().trim(),
      phone: data.phone.trim(),
    });

    try {
      const result = await registerTenant({
        email: data.email.trim(),
        password: data.password,
        fullName: data.fullName.trim(),
        projectCode: data.projectCode.toUpperCase().trim(),
        unitNumber: undefined,
        phone: data.phone.trim()
      });

      if (result.success) {
        authLogger.info('Enhanced registration completed successfully, auto-navigating to tenant dashboard');
        
        setTimeout(() => {
          navigate('/tenant', { replace: true });
        }, 1500);
        
        return;
      }
    } catch (error: any) {
      authLogger.error('Enhanced registration failed', error);
      
      try {
        const result = await onSubmit({
          email: data.email,
          password: data.password,
          fullName: data.fullName,
          role: 'tenant',
          projectCode: data.projectCode.toUpperCase().trim(),
          unitNumber: undefined,
          phone: data.phone.trim()
        });

        if (result?.autoLoggedIn) {
          authLogger.info('Original system auto-logged in user');
          return;
        }

        if (result?.switchToLogin) {
          authLogger.info('Original system requests login switch');
        }
      } catch (fallbackError) {
        authLogger.error('Both registration systems failed', fallbackError);
      }
    }
  };

  const handleContractorSignup = () => {
    navigate('/login-contractor');
  };

  const isFormLoading = loading || isRegistering;
  const progress = getProgress();

  return (
    <div className="space-y-6">
      <RegistrationProgress 
        progress={progress}
        isVisible={isRegistering}
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onFormSubmit)} className={`space-y-6 ${isRegistering ? 'opacity-50 pointer-events-none' : ''}`}>
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>שם מלא</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="הקלד שם מלא"
                      disabled={isFormLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>כתובת אימייל</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="הקלד את האימייל שלך"
                      disabled={isFormLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>מספר טלפון</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="הקלד מספר טלפון"
                      disabled={isFormLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>סיסמה</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="הקלד סיסמה"
                      disabled={isFormLoading}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <ProjectCodeField
              value={form.watch('projectCode')}
              onChange={(value) => form.setValue('projectCode', value)}
              isLoading={isFormLoading}
              onValidationChange={handleProjectCodeValidation}
            />
          </div>

          {error && (
            <Alert variant="destructive" className="text-right">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            className="w-full h-12 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg disabled:opacity-50"
            disabled={isFormLoading || !codeValidated || !!codeError}
          >
            {isFormLoading ? 'נרשם...' : 'התחבר כדייר'}
          </Button>

          <div className="text-center">
            <button
              type="button"
              onClick={handleContractorSignup}
              className="text-sm text-blue-600 hover:text-blue-500 underline mr-1 font-medium"
              disabled={isRegistering}
            >
              אתה קבלן? לחץ כאן להרשמה
            </button>
          </div>
        </form>
      </Form>
    </div>
  );
});

SignupFormRHF.displayName = 'SignupFormRHF';