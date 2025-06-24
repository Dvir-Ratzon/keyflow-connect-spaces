import { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';

export const useAuthRedirect = () => {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // בדיקה אם יש פרמטרים של איפוס סיסמה ב-URL
    const hashParams = new URLSearchParams(window.location.hash.substring(1));
    const type = hashParams.get('type');
    const accessToken = hashParams.get('access_token');

    // אם זה טוקן של איפוס סיסמה ואנחנו לא בדף איפוס סיסמה
    if (type === 'recovery' && accessToken && location.pathname !== '/reset-password') {
      console.log('Recovery token detected, redirecting to reset-password');
      // שמירת הפרמטרים והעברה לדף איפוס סיסמה
      navigate('/reset-password' + window.location.hash);
    }
  }, [navigate, location]);
};
