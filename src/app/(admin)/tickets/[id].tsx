import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlaceholderScreen
      title="Ticket"
      prototype="#/aticket/<id>"
      todo="Ticket thread with staff reply, resolve / reopen."
    >
      <Text muted>id: {id}</Text>
    </PlaceholderScreen>
  );
}
