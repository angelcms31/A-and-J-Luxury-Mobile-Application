import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function NotFound() {
  return (
    <PlaceholderScreen
      title="Not found"
      todo="This page does not exist, or you do not have access to it."
      links={[{ label: 'Go to start', href: '/' }]}
    />
  );
}
