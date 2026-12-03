import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';

export default function TicketScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return (
    <PlaceholderScreen
      title="Ticket"
      prototype="#/ticket/<id>"
      todo="Ticket thread (ticket_messages, Realtime) and reply box."
    >
      <Text muted>id: {id}</Text>
    </PlaceholderScreen>
  );
}
