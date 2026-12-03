import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function ListanitemScreen() {
  return (
    <PlaceholderScreen
      title="List an item"
      prototype="#/consignform"
      todo="Consignment form: item details, photo slots (expo-image-picker → consignment-photos bucket), payout method. Inserts status = submitted."
    />
  );
}
