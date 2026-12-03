import { AccountActions } from '@/components/AccountActions';
import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';
import { useAuth } from '@/features/auth';

export default function DashboardScreen() {
  const { profile } = useAuth();
  return (
    <PlaceholderScreen
      title="Dashboard"
      prototype="#/admin"
      todo="Sales and queue overview (orders from Shopify later; app queues from Supabase)."
      links={[
        { label: 'Tickets', href: '/tickets' },
        { label: 'Example ticket', href: '/tickets/demo' },
        { label: 'Reports', href: '/reports' },
        { label: 'Live selling', href: '/live-selling' },
        { label: 'Embeds', href: '/embeds' },
        { label: 'Team', href: '/team' },
      ]}
    >
      <Text muted>Staff: {profile?.full_name ?? profile?.id}</Text>
      <AccountActions />
    </PlaceholderScreen>
  );
}
