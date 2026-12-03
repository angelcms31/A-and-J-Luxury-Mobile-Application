import { useQuery } from '@tanstack/react-query';

import { PlaceholderScreen, type PlaceholderLink } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';
import { useAuth } from '@/features/auth';
import { formatMoney } from '@/lib/format';
import { catalog } from '@/lib/shopify';

/** Every customer route, so navigation can be checked end to end while screens are TODO. */
const ROUTES: PlaceholderLink[] = [
  { label: 'Shop (collections)', href: '/shop' },
  { label: 'Search', href: '/shop/search' },
  { label: 'Brands', href: '/shop/brands' },
  { label: 'Discover', href: '/discover' },
  { label: 'Cart', href: '/cart' },
  { label: 'Saved', href: '/saved' },
  { label: 'My activity', href: '/activity' },
  { label: 'Notifications', href: '/notifications' },
  { label: 'Consign', href: '/consign' },
  { label: 'List an item (consign form)', href: '/consignform' },
  { label: 'Layaway', href: '/layaway' },
  { label: 'Book a viewing', href: '/viewing' },
  { label: 'Live selling', href: '/live' },
  { label: 'Reels', href: '/reels' },
  { label: 'On Facebook', href: '/facebook' },
  { label: 'Support', href: '/support' },
  { label: 'New ticket', href: '/support/new' },
  { label: 'FAQs', href: '/faqs' },
  { label: 'Authenticity', href: '/authenticity' },
  { label: 'Contact', href: '/contact' },
  { label: 'Info: shipping', href: '/info/shipping' },
  { label: 'Profile / settings', href: '/settings' },
  { label: 'Staff dashboard (staff only)', href: '/dashboard' },
];

export default function Home() {
  const { status, profile } = useAuth();
  const newest = useQuery({
    queryKey: ['catalog', 'products', 'home'],
    queryFn: () => catalog.listProducts({ first: 3 }),
  });

  return (
    <PlaceholderScreen
      title="Home"
      prototype="#/home"
      todo="Hero banners, new arrivals, categories, promo, consign CTA (prototype home)."
      links={
        status === 'guest'
          ? [{ label: 'Log in or create account', href: '/login' }, ...ROUTES]
          : ROUTES
      }
    >
      <Text muted>
        {status === 'guest'
          ? 'Browsing as a guest'
          : `Signed in${profile?.full_name ? ` as ${profile.full_name}` : ''}`}
        {' · '}catalog: {catalog.source}
      </Text>
      {newest.data?.items.map((p) => (
        <Text key={p.id}>
          {p.vendor} · {p.title} · {formatMoney(p.price)}
        </Text>
      ))}
      {newest.isError ? <Text>Catalog error: {String(newest.error)}</Text> : null}
    </PlaceholderScreen>
  );
}
