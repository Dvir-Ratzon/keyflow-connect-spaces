import { Wrench } from 'lucide-react';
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
        {/* Welcome Message - Right Side (now first) */}
        <div className="text-right order-2 lg:order-1 w-full lg:w-auto flex flex-col items-center lg:items-end">
          <div className="w-full flex justify-center lg:justify-end">
            <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3 text-center lg:text-right">
              <span>
                שלום, {getDisplayName()}! 👋
              </span>
            </h1>
          </div>
          <p className="text-gray-600 mb-2 text-center lg:text-right">ברוך הבא לדשבורד הדיירים שלך</p>
        </div>
        {/* Company Info - Right: Logo, then left: Text */}
        <div className="flex flex-col items-center lg:flex-row lg:items-center gap-2 order-1 lg:order-2 w-full lg:w-auto">
          <div className="h-12 w-12 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden mx-auto lg:mx-0">
            {project?.contractor?.company_logo_url ? (
              <img
                src={project.contractor.company_logo_url}
                alt={`לוגו ${getCompanyName()}`}
                className="object-contain h-10 w-10"
              />
            ) : (
              <div className="bg-blue-600 text-white text-lg h-full w-full flex items-center justify-center rounded-xl">
                {getInitials(getCompanyName())}
              </div>
            )}
          </div>
          <div className="text-center lg:text-left">
            <h2 className="text-lg font-bold text-gray-900">{getCompanyName()}</h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantWelcomeHeader;
