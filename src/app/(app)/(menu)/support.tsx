import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function SupportScreen() {
  return (
    <PlaceholderScreen
      title="Support"
      prototype="#/support"
      todo="Ava FAQ assistant (faq_entries keyword match) and my tickets."
      links={[
        { label: 'New ticket', href: '/support/new' },
        { label: 'Example ticket', href: '/ticket/demo' },
      ]}
    />
  );
}
