
import { useAuth } from '@/hooks/useAuth';
import { useTenantProject } from '@/hooks/useTenantProject';
import { Building2 } from 'lucide-react';

const TenantWelcomeHeader = () => {
  const { profile } = useAuth();
  const { data: project } = useTenantProject();

  const getDisplayName = () => {
    return profile?.full_name || 'דייר';
  };

  const getCompanyName = () => {
    return project?.contractor?.company_name || project?.contractor?.full_name || 'הקבלן';
  };

  const getInitials = (name: string) => {
    if (!name) return 'K';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-lg p-6 text-white mb-6">
      <div className="flex flex-row-reverse items-center justify-between">
        <div className="text-right">
          <h1 className="text-2xl font-bold mb-2">
            שלום, {getDisplayName()}! 👋
          </h1>
          <p className="text-blue-100 text-lg">
            ברוכים הבאים לדשבורד שלכם
          </p>
        </div>
        
        {/* Company Info */}
        <div className="flex flex-row-reverse items-center gap-4 bg-white/10 rounded-lg p-4">
          <div className="text-right">
            <p className="text-sm text-blue-100">מנוהל על ידי</p>
            <p className="font-semibold text-lg">{getCompanyName()}</p>
          </div>
          <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center overflow-hidden">
            {project?.contractor?.company_logo_url ? (
              <img
                src={project.contractor.company_logo_url}
                alt={`לוגו ${getCompanyName()}`}
                className="object-contain h-10 w-10"
              />
            ) : (
              <div className="text-white text-lg font-bold">
                {getInitials(getCompanyName())}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantWelcomeHeader;
