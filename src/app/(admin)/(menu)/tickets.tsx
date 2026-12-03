import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function TicketsScreen() {
  return (
    <PlaceholderScreen
      title="Tickets"
      prototype="#/atickets"
      todo="All tickets queue (staff RLS), filters by status."
      links={[{ label: 'Example ticket', href: '/tickets/demo' }]}
    />
  );
}
