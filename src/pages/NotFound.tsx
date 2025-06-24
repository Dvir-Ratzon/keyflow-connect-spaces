
import { useLocation, Link } from "react-router-dom";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Home, AlertTriangle } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error(
      "404 Error: User attempted to access non-existent route:",
      location.pathname
    );
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50" dir="rtl">
      <div className="text-center max-w-md mx-auto p-8">
        <div className="mb-8">
          <AlertTriangle className="h-24 w-24 text-gray-400 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
          <h2 className="text-xl text-gray-600 mb-4">דף לא נמצא</h2>
          <p className="text-gray-500 mb-8">
            הדף שאתה מחפש לא קיים או הועבר למקום אחר
          </p>
        </div>
        
        <div className="space-y-4">
          <Button asChild className="w-full">
            <Link to="/" className="flex items-center justify-center gap-2">
              <Home className="h-4 w-4" />
              חזור לדף הבית
            </Link>
          </Button>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <Button variant="outline" asChild className="flex-1">
              <Link to="/auth">כניסה לדיירים</Link>
            </Button>
            <Button variant="outline" asChild className="flex-1">
              <Link to="/login-contractor">כניסה לקבלנים</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
