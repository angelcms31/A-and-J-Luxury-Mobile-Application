import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function InquireScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlaceholderScreen
      title="Inquire"
      prototype="#/inquire/<id>"
      todo="Fallback inquiry flow from the prototype, kept until the client confirms Shopify checkout."
    >
      <Text muted>id: {id}</Text>
    </PlaceholderScreen>
  );
}
