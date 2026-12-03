import { AccountActions } from '@/components/AccountActions';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function SettingsScreen() {
  return (
    <PlaceholderScreen
      title="Profile"
      prototype="#/settings"
      todo="Edit profile (name, phone), notification settings, delete account."
    >
      <AccountActions />
    </PlaceholderScreen>
  );
}
