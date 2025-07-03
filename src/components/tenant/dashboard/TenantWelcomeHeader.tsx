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
        <div className="text-right order-2 lg:order-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3 justify-end">
            <span>
              שלום, {getDisplayName()}! 👋
            </span>
            <Wrench className="h-8 w-8 text-blue-600" />
          </h1>
          <p className="text-gray-600 mb-2">ברוך הבא לדשבורד הדיירים שלך</p>
          <div className="flex items-center gap-2 text-gray-600 justify-end">
            <span className="text-sm font-medium">הכל מסודר ומעודכן עבורך</span>
            <div className="h-2 w-2 bg-green-500 rounded-full"></div>
          </div>
        </div>
        {/* Company Info - Left Side (now last) */}
        <div className="flex flex-row-reverse items-center gap-4 order-1 lg:order-2">
          <div className="h-12 w-12 rounded-xl bg-white border shadow flex items-center justify-center overflow-hidden">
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
          <div className="text-left">
            <h2 className="text-lg font-bold text-gray-900">{getCompanyName()}</h2>
            <p className="text-sm text-gray-600">מנהל את הפרויקט שלך</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantWelcomeHeader;
