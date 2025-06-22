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
        // תהליך הרשמה
        if (!fullName.trim()) {
          setError('שם מלא נדרש');
          return;
        }

        // אימות קוד פרויקט עבור דיירים
        if (role === 'tenant' && !projectCode.trim()) {
          setError('קוד פרויקט נדרש עבור דיירים');
          return;
        }

        if (role === 'tenant' && projectCode.length !== 6) {
          setError('קוד פרויקט חייב להכיל 6 תווים');
          return;
        }

        console.log('Starting signup process for:', email, 'role:', role);

        let projectData = null;
        
        // בדיקת קוד פרויקט עבור דיירים
        if (role === 'tenant' && projectCode.trim()) {
          console.log('Validating project code:', projectCode);
          
          // בדיקה ראשונה בטבלת project_codes
          const { data: codeData, error: codeError } = await supabase
            .from('project_codes')
            .select(`
              project_id,
              code,
              is_active,
              expires_at,
              project:project_id(id, name, address, contractor_id)
            `)
            .eq('code', projectCode.trim().toUpperCase())
            .eq('is_active', true)
            .maybeSingle();

          if (codeData && codeData.project) {
            // בדיקת תוקף הקוד
            if (codeData.expires_at && new Date(codeData.expires_at) < new Date()) {
              setError('קוד פרויקט פג תוקף');
              return;
            }
            
            projectData = codeData;
            console.log('Project code found in project_codes table:', projectData);
          } else {
            // בדיקה נוספת בטבלת projects
            const { data: projectFromAccessCode, error: projectAccessError } = await supabase
              .from('projects')
              .select('id, name, address, contractor_id')
              .eq('access_code', projectCode.trim().toUpperCase())
              .maybeSingle();
              
            if (!projectFromAccessCode) {
              console.error('Project code validation error - not found in either table');
              setError('קוד פרויקט לא תקין או לא פעיל');
              return;
            }
            
            console.log('Project code found in projects table, synchronizing...');
            
            // יצירת רשומה חדשה בטבלת project_codes לסנכרון
            const { error: createCodeError } = await supabase
              .from('project_codes')
              .insert({
                project_id: projectFromAccessCode.id,
                code: projectCode.trim().toUpperCase(),
                is_active: true
              });
              
            if (createCodeError) {
              console.error('Error synchronizing project code:', createCodeError);
              // ניתן להמשיך בכל זאת
            } else {
              console.log('Successfully synchronized project code to project_codes table');
            }
            
            // שימוש בנתונים מהפרויקט שנמצא
            projectData = {
              project_id: projectFromAccessCode.id,
              code: projectCode.trim().toUpperCase(),
              project: projectFromAccessCode
            };
          }

          console.log('Project code validated successfully:', projectData);
        }

        // הגדרת אפשרויות רישום - ללא אימות מייל עבור דיירים
        const signUpOptions = {
          email: email.trim(),
          password: password,
          options: {
            data: {
              full_name: fullName.trim(),
              role: role,
              ...(role === 'tenant' && projectCode && { 
                project_code: projectCode.toUpperCase(),
                unit_number: unitNumber 
              })
            },
            // לא לשלוח מייל אימות עבור דיירים
            emailRedirectTo: role === 'tenant' ? undefined : `${window.location.origin}/`
          }
        };

        // רישום המשתמש
        console.log('Creating user account...');
        const { data: authData, error: signUpError } = await supabase.auth.signUp(signUpOptions);

        if (signUpError || !authData.user) {
          console.error('Signup error:', signUpError);
          if (signUpError?.message?.includes('User already registered')) {
            setError('המשתמש כבר רשום במערכת');
          } else {
            setError(signUpError?.message || 'שגיאה בהרשמה');
          }
          toast.error('שגיאה בהרשמה');
          return;
        }

        console.log('User created successfully:', authData.user.id);

        // יצירת פרופיל ידנית
        console.log('Creating user profile...');
        const { error: profileError } = await supabase
          .from('profiles')
          .insert({
            id: authData.user.id,
            email: email.trim(),
            full_name: fullName.trim(),
            role: role,
          });

        if (profileError) {
          console.error('Error creating profile:', profileError);
          console.warn('Profile creation error (may be handled by trigger):', profileError);
        } else {
          console.log('Profile created successfully');
        }

        // שיוך דייר לפרויקט
        if (role === 'tenant' && projectData) {
          console.log("Creating project tenant link:", {
            project_id: projectData.project_id,
            tenant_id: authData.user.id,
            unit_number: unitNumber?.trim() || null
          });

          const { error: tenantProjectError } = await supabase
            .from("project_tenants")
            .insert({
              project_id: projectData.project_id,
              tenant_id: authData.user.id,
              unit_number: unitNumber?.trim() || null,
            });

          if (tenantProjectError) {
            console.error("Error linking tenant to project:", tenantProjectError);
            console.warn('Failed to link tenant to project, but user was created successfully');
          } else {
            console.log('Tenant successfully linked to project');
          }
        }

        // כניסה אוטומטית לאחר הרשמה (מבוצע רק עבור דיירים)
        if (role === 'tenant') {
          console.log('Attempting auto-login for tenant...');
          try {
            const { error: signInError } = await supabase.auth.signInWithPassword({
              email: email.trim(),
              password: password,
            });

            if (signInError) {
              // אם הכניסה האוטומטית נכשלה, מעבירים לדף ההתחברות
              console.error('Error auto-signing in:', signInError);
              setError('הרישום הושלם אך התרחשה שגיאה בהתחברות האוטומטית. אנא התחבר ידנית.');
              toast.success('הרישום הושלם בהצלחה! אנא התחבר למערכת');
              setIsLogin(true);
            } else {
              // אם הכניסה האוטומטית הצליחה, מעבירים לדשבורד
              console.log('Auto-login successful for tenant');
              toast.success('הרישום והכניסה הושלמו בהצלחה!');
              
              // איפוס הטופס
              setEmail('');
              setPassword('');
              setFullName('');
              setProjectCode('');
              setUnitNumber('');
              
              // הניווט יתבצע אוטומטית דרך useAuth
            }
          } catch (err) {
            console.error("Error auto-signing in:", err);
            toast.success('הרישום הושלם בהצלחה! אנא התחבר למערכת');
            setIsLogin(true);
          }
        } else {
          // עבור קבלנים - הרישום הרגיל עם אימות מייל
          toast.success('הרישום הושלם בהצלחה! בדוק את המייל שלך לאימות');
          setIsLogin(true);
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
