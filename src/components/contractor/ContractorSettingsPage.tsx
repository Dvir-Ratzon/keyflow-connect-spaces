
import { ProfileSection } from './settings/ProfileSection';
import { PasswordChangeSection } from './settings/PasswordChangeSection';
import { BusinessSettingsSection } from './settings/BusinessSettingsSection';
import { NotificationSettingsSection } from './settings/NotificationSettingsSection';
import { AccountActionsSection } from './settings/AccountActionsSection';

const ContractorSettingsPage = () => {
  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">הגדרות</h1>
        <p className="text-gray-600 mt-2">נהל את הפרופיל והעדפות החשבון שלך</p>
      </div>

      <ProfileSection />
      <PasswordChangeSection />
      <BusinessSettingsSection />
      <NotificationSettingsSection />
      <AccountActionsSection />
    </div>
  );
};

export default ContractorSettingsPage;
