import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function ConsignScreen() {
  return (
    <PlaceholderScreen
      title="Consign"
      prototype="#/consign"
      todo="How consignment works + my consignments with status tracker (submitted → paid_out)."
      links={[{ label: 'List an item', href: '/consignform' }]}
    />
  );
}
