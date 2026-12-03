import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function NewticketScreen() {
  return (
    <PlaceholderScreen
      title="New ticket"
      prototype="#/ticketnew"
      todo="Subject, category, first message; inserts tickets + ticket_messages."
    />
  );
}
