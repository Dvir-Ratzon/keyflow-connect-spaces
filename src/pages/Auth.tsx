
import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Building2, Users, KeyRound } from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

const Auth = () => {
  const { signIn, loading } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'contractor' | 'tenant'>('tenant');
  const [projectCode, setProjectCode] = useState('');
  const [unitNumber, setUnitNumber] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      if (isLogin) {
        console.log('Attempting login for:', email);
        const { error } = await signIn(email, password);
        if (error) {
          console.error('Login error:', error);
          setError(error.message || 'שגיאה בהתחברות');
          toast.error('שגיאה בהתחברות');
        } else {
          toast.success('התחברות בוצעה בהצלחה!');
        }
      } else {
        if (!fullName.trim()) {
          setError('שם מלא נדרש');
          return;
        }

        // Validate project code for tenants
        if (role === 'tenant' && !projectCode.trim()) {
          setError('קוד פרויקט נדרש עבור דיירים');
          return;
        }

        // Validate project code format (6 characters)
        if (role === 'tenant' && projectCode.length !== 6) {
          setError('קוד פרויקט חייב להכיל 6 תווים');
          return;
        }

        console.log('Attempting signup for:', email, 'role:', role, 'projectCode:', projectCode);
        
        // Validate project code and get project info for tenants
        let projectInfo = null;
        if (role === 'tenant' && projectCode) {
          console.log('Validating project code:', projectCode);
          const { data: projectData, error: projectError } = await supabase
            .from('projects')
            .select('id, contractor_id, name')
            .eq('access_code', projectCode.toUpperCase())
            .single();

          if (projectError || !projectData) {
            console.error('Project validation error:', projectError);
            setError('קוד פרויקט לא תקין');
            return;
          }

          projectInfo = projectData;
          console.log('Project validated:', projectInfo);
        }

        // Sign up with automatic verification
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email: email.trim(),
          password: password,
          options: {
            emailRedirectTo: `${window.location.origin}/`,
            data: {
              full_name: fullName.trim(),
              role: role,
              ...(role === 'tenant' && projectCode && { 
                project_code: projectCode.toUpperCase(),
                unit_number: unitNumber 
              })
            }
          }
        });

        if (signupError) {
          console.error('Signup error:', signupError);
          if (signupError.message?.includes('User already registered')) {
            setError('המשתמש כבר רשום במערכת');
          } else if (signupError.message?.includes('duplicate key value')) {
            setError('המשתמש כבר רשום במערכת');
          } else if (signupError.message?.includes('Invalid') && signupError.message?.includes('project code')) {
            setError('קוד פרויקט לא תקין או פג תוקף');
          } else {
            setError(signupError.message || 'שגיאה ברישום');
          }
          toast.error('שגיאה ברישום');
          return;
        }

        console.log('User created successfully:', signupData.user?.id);

        // For tenants, create project-tenant link
        if (role === 'tenant' && projectInfo && signupData.user) {
          console.log("Creating project tenant link:", {
            project_id: projectInfo.id,
            tenant_id: signupData.user.id,
            unit_number: unitNumber?.trim() || null
          });

          const { error: tenantProjectError } = await supabase
            .from("project_tenants")
            .insert({
              project_id: projectInfo.id,
              tenant_id: signupData.user.id,
              unit_number: unitNumber?.trim() || null,
            });

          if (tenantProjectError) {
            console.error("Error linking tenant to project:", tenantProjectError);
            // Don't block signup for this error, just log it
            console.warn('Failed to link tenant to project, but user was created successfully');
          } else {
            console.log('Tenant successfully linked to project');
          }
        }

        // Auto-login after successful signup
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (signInError) {
          console.error('Error auto-signing in:', signInError);
          setError('הרישום הושלם אך התרחשה שגיאה בהתחברות האוטומטית. אנא התחבר ידנית.');
          toast.error('אנא התחבר ידנית');
          setIsLogin(true);
        } else {
          toast.success('הרישום הושלם בהצלחה! מתחבר אוטומטית...');
          // Reset form
          setEmail('');
          setPassword('');
          setFullName('');
          setProjectCode('');
          setUnitNumber('');
          
          // Redirect will happen automatically via useAuth
        }
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      setError('שגיאה בלתי צפויה');
      toast.error('שגיאה בלתי צפויה');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4" dir="rtl">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-blue-600 p-3 rounded-lg">
              <KeyRound className="h-8 w-8 text-white" />
            </div>
          </div>
          <CardTitle className="text-2xl font-bold text-gray-900">KeyFlow</CardTitle>
          <CardDescription>
            מערכת ניהול נכסים לקבלנים ודיירים
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={isLogin ? 'login' : 'signup'} onValueChange={(value) => {
            setIsLogin(value === 'login');
            setError('');
          }}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">התחברות</TabsTrigger>
              <TabsTrigger value="signup">הרשמה</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email">דוא"ל</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="text-right"
                    placeholder="example@email.com"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">סיסמה</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="text-right"
                    placeholder="••••••••"
                    disabled={isSubmitting}
                  />
                </div>
                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <Button type="submit" className="w-full" disabled={loading || isSubmitting}>
                  {isSubmitting ? 'מתחבר...' : 'התחבר'}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">שם מלא</Label>
                  <Input
                    id="fullName"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    className="text-right"
                    placeholder="שם פרטי ומשפחה"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">דוא"ל</Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="text-right"
                    placeholder="example@email.com"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">סיסמה</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="text-right"
                    placeholder="••••••••"
                    disabled={isSubmitting}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="role">סוג משתמש</Label>
                  <Select 
                    value={role} 
                    onValueChange={(value: 'contractor' | 'tenant') => {
                      setRole(value);
                      // Clear project-related fields when switching to contractor
                      if (value === 'contractor') {
                        setProjectCode('');
                        setUnitNumber('');
                      }
                    }}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tenant">
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          דייר
                        </div>
                      </SelectItem>
                      <SelectItem value="contractor">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          קבלן
                        </div>
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Project code fields - only show for tenants */}
                {role === 'tenant' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="projectCode">קוד פרויקט *</Label>
                      <Input
                        id="projectCode"
                        type="text"
                        value={projectCode}
                        onChange={(e) => setProjectCode(e.target.value.toUpperCase())}
                        required
                        className="text-right font-mono text-center tracking-widest"
                        placeholder="ABC123"
                        maxLength={6}
                        disabled={isSubmitting}
                      />
                      <p className="text-xs text-gray-500">הכנס את קוד הגישה בן 6 התווים שקיבלת מהקבלן</p>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="unitNumber">מספר יחידה (אופציונלי)</Label>
                      <Input
                        id="unitNumber"
                        type="text"
                        value={unitNumber}
                        onChange={(e) => setUnitNumber(e.target.value)}
                        className="text-right"
                        placeholder="דירה 5, חנות 2, וכו'"
                        disabled={isSubmitting}
                      />
                    </div>
                  </>
                )}

                {error && (
                  <Alert variant="destructive">
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                <Button type="submit" className="w-full" disabled={loading || isSubmitting}>
                  {isSubmitting ? 'נרשם...' : 'הירשם'}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default Auth;
