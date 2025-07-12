
import { useAuth } from '@/hooks/useAuth';
import { useTenantProject } from '@/hooks/useTenantProject';

const TenantWelcomeHeader = () => {
  const { profile } = useAuth();
  const { data: project } = useTenantProject();

  const getCompanyName = () => {
    return project?.contractor?.company_name || project?.contractor?.full_name || 'הקבלן';
  };

  const getInitials = (name: string) => {
    if (!name) return 'K';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-lg md:rounded-xl p-4 md:p-6 border border-blue-100">
      <div className="flex justify-center">
        {/* Logo Section - Centered */}
        <div className="flex justify-center">
          {project?.contractor?.company_logo_url ? (
            <img
              src={project.contractor.company_logo_url + '?v=' + Date.now()}
              alt={`לוגו ${getCompanyName()}`}
              className="h-12 sm:h-14 md:h-20 object-contain max-w-[200px] sm:max-w-[240px] md:max-w-[320px]"
            />
          ) : (
            <div className="flex items-center justify-center h-12 sm:h-14 md:h-20">
              <div className="bg-blue-600 text-white text-xl sm:text-2xl md:text-3xl h-12 w-12 sm:h-14 sm:w-14 md:h-20 md:w-20 flex items-center justify-center rounded-lg md:rounded-xl">
                {getInitials(getCompanyName())}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TenantWelcomeHeader;