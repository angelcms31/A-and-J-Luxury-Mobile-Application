import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';
import { catalog } from '@/lib/shopify';
import { formatMoney } from '@/lib/format';

export default function PieceScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const product = useQuery({
    queryKey: ['catalog', 'product', id],
    queryFn: () => catalog.getProduct(id),
  });
  const p = product.data;

  return (
    <PlaceholderScreen
      title={p?.title ?? 'Piece'}
      prototype="#/p/<id>"
      todo="Product detail: photos, condition, inclusions, flaws, price; Add to bag, Layaway, Book a viewing, Inquire."
      links={[
        { label: 'Layaway', href: '/layaway' },
        { label: 'Book a viewing', href: '/viewing' },
        { label: 'Inquire', href: { pathname: '/inquire/[id]', params: { id: id } } },
      ]}
    >
      <Text muted>
        Handle: {id} · source: {catalog.source}
      </Text>
      {product.isPending ? <Text muted>Loading…</Text> : null}
      {product.isError ? <Text>Could not load: {String(product.error)}</Text> : null}
      {product.isSuccess && !p ? <Text>Not found.</Text> : null}
      {p ? (
        <>
          <Text>{p.vendor}</Text>
          <Text accent>{formatMoney(p.price)}</Text>
          <Text muted>
            Condition {p.details.condition ?? '-'} · {p.details.inclusions ?? '-'}
          </Text>
        </>
      ) : null}
    </PlaceholderScreen>
  );
}
