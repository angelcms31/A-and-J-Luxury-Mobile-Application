import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function MyactivityScreen() {
  return (
    <PlaceholderScreen
      title="My activity"
      prototype="#/requests"
      todo="List of my consignments, layaways, viewings and tickets (Supabase, own rows via RLS)."
      links={[{ label: 'Example request', href: '/activity/demo' }]}
    />
  );
}
