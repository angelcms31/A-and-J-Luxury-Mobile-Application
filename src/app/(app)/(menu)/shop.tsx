import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function ShopScreen() {
  return (
    <PlaceholderScreen
      title="Shop"
      prototype="#/collections"
      todo="Collections grid with images from the catalog (Shopify collections)."
      links={[
        { label: 'Search', href: '/shop/search' },
        { label: 'Brands', href: '/shop/brands' },
        { label: 'Collection: Bags', href: '/shop/collection/bags' },
      ]}
    />
  );
}
