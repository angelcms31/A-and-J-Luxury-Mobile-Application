import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function InformationScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  return (
    <PlaceholderScreen
      title="Information"
      prototype="#/info/<slug>"
      todo="Static info pages: shipping, returns, payment (client to supply text)."
    >
      <Text muted>slug: {slug}</Text>
    </PlaceholderScreen>
  );
}
