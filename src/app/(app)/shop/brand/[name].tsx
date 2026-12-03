import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function BrandScreen() {
  const { name } = useLocalSearchParams<{ name: string }>();
  return (
    <PlaceholderScreen title="Brand" prototype="#/brand/<name>" todo="Products filtered by vendor.">
      <Text muted>name: {name}</Text>
    </PlaceholderScreen>
  );
}
