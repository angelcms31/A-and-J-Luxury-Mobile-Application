import { PlaceholderScreen } from '@/components/PlaceholderScreen';

export default function CartScreen() {
  return (
    <PlaceholderScreen
      title="Cart"
      prototype="#/cart"
      todo="Shopify cart via catalog.getCart(cartId); Checkout button presents Checkout Kit with the cart checkoutUrl. Mock catalog: checkout disabled."
      links={[{ label: 'Inquire (fallback flow)', href: '/inquire/demo' }]}
    />
  );
}
