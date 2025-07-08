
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
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex justify-center">
        {/* Logo Section - Centered */}
        <div className="flex justify-center">
          {project?.contractor?.company_logo_url ? (
            <img
              src={project.contractor.company_logo_url}
              alt={`לוגו ${getCompanyName()}`}
              className="h-14 md:h-20 object-contain max-w-[240px] md:max-w-[320px]"
            />
          ) : (
            <div className="flex items-center justify-center h-14 md:h-20">
              <div className="bg-blue-600 text-white text-2xl md:text-3xl h-14 w-14 md:h-20 md:w-20 flex items-center justify-center rounded-xl">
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
