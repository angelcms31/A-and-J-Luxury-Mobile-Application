import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function ResetpasswordScreen() {
  return (
    <PlaceholderScreen
      title="Reset password"
      prototype="#/forgot"
      todo="Email field that calls resetPassword(); deep link back into the app to set a new password."
      links={[{ label: 'Back to log in', href: '/login' }]}
    />
  );
}
