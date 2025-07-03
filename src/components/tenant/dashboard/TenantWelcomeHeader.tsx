
import { useAuth } from '@/hooks/useAuth';
import { useTenantProject } from '@/hooks/useTenantProject';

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
    <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
      <div className="flex flex-row-reverse items-center justify-between">
        <div className="text-right">
          <h1 className="text-xl font-bold mb-1">
            שלום, {getDisplayName()}! 👋
          </h1>
          <p className="text-blue-100 text-sm">
            מה שלומך היום?
          </p>
        </div>
        
        {/* Company Info - Compact */}
        <div className="flex flex-row-reverse items-center gap-3">
          <div className="text-right">
            <p className="text-xs text-blue-100">מנוהל על ידי</p>
            <p className="font-medium text-sm">{getCompanyName()}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-white/20 flex items-center justify-center overflow-hidden">
            {project?.contractor?.company_logo_url ? (
              <img
                src={project.contractor.company_logo_url}
                alt={`לוגו ${getCompanyName()}`}
                className="object-contain h-8 w-8"
              />
            ) : (
              <div className="text-white text-sm font-bold">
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
