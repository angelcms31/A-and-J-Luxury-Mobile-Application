import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function RequestScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlaceholderScreen
      title="Request"
      prototype="#/request/<id>"
      todo="Detail of one consignment, layaway, viewing or ticket with its status history."
    >
      <Text muted>id: {id}</Text>
    </PlaceholderScreen>
  );
}
