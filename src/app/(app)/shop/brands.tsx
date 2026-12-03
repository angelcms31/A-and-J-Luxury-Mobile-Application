import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function BrandsScreen() {
  return (
    <PlaceholderScreen
      title="Brands"
      prototype="#/brands"
      todo="Brand list (Shopify vendors)."
      links={[{ label: 'Example brand', href: '/shop/brand/Casa%20Verdi' }]}
    />
  );
}
