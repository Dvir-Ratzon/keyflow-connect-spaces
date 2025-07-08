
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
    <div className="bg-gradient-to-l from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        {/* Logo Section - Centered on mobile, left on desktop */}
        <div className="flex justify-center lg:justify-start flex-1">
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
        
        {/* Personal Greeting - Right side on desktop, centered on mobile */}
        <div className="flex justify-center lg:justify-end">
          <div className="text-center lg:text-right">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 flex items-center gap-3 justify-center lg:justify-end">
              <span>
                שלום, {getDisplayName()}! <span className="hidden lg:inline">👋</span>
              </span>
            </h1>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantWelcomeHeader;
