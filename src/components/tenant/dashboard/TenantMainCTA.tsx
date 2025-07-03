
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

const TenantMainCTA = () => {
  return (
    <div className="flex justify-center">
      <Link to="/tenant/service-requests">
        <Button 
          size="lg" 
          className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
        >
          <Plus className="h-5 w-5 ml-2" />
          הודעה חדשה לקבלן
        </Button>
      </Link>
    </div>
  );
};

export default TenantMainCTA;
