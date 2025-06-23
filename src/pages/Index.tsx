
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, Users, KeyRound, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';

const Index = () => {
  const { user } = useAuth();

  if (user) {
    // This shouldn't happen as authenticated users are redirected in App.tsx
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100" dir="rtl">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-lg">
              <KeyRound className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">KeyFlow</span>
          </div>
          <Link to="/auth">
            <Button>
              כניסה למערכת
              <ArrowLeft className="mr-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-12">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            ניהול נכסים
            <span className="text-blue-600 block">חכם ופשוט</span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            מערכת ניהול מתקדמת לקבלנים ודיירים. נהל פרויקטים, קבל קריאות שירות וטפל בהן בצורה יעילה ומקצועית
          </p>
          <Link to="/auth">
            <Button size="lg" className="text-lg px-8 py-6">
              התחל עכשיו
              <ArrowLeft className="mr-2 h-5 w-5" />
            </Button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-blue-100 p-3 rounded-full w-fit mb-4">
                <Building2 className="h-8 w-8 text-blue-600" />
              </div>
              <CardTitle>ניהול פרויקטים</CardTitle>
              <CardDescription>
                צור וניהול פרויקטים עם קודי גישה ייחודיים לכל פרויקט
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-green-100 p-3 rounded-full w-fit mb-4">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <CardTitle>ניהול דיירים</CardTitle>
              <CardDescription>
                דיירים יכולים להצטרף לפרויקטים ולפתוח קריאות שירות בקלות
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto bg-orange-100 p-3 rounded-full w-fit mb-4">
                <KeyRound className="h-8 w-8 text-orange-600" />
              </div>
              <CardTitle>מעקב קריאות</CardTitle>
              <CardDescription>
                מעקב מלא אחר כל קריאות השירות מרגע הפתיחה ועד לטיפול
              </CardDescription>
            </CardHeader>
          </Card>
        </div>

        {/* CTA Section */}
        <div className="bg-white rounded-2xl p-8 md:p-12 text-center shadow-lg">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            מוכן להתחיל?
          </h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            הצטרף אלינו עכשיו וחווה ניהול נכסים מתקדם ויעיל. המערכת מתאימה לקבלנים ודיירים כאחד
          </p>
          <Link to="/auth">
            <Button size="lg" className="text-lg px-8 py-6">
              הרשמה בחינם
              <ArrowLeft className="mr-2 h-5 w-5" />
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
};

export default Index;
