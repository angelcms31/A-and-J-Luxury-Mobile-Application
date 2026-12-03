import { useQuery } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';

import { PlaceholderScreen } from '@/components/PlaceholderScreen';
import { Text } from '@/components/Text';
import { catalog } from '@/lib/shopify';
import { formatMoney } from '@/lib/format';

export default function CollectionScreen() {
  const { handle } = useLocalSearchParams<{ handle: string }>();
  const products = useQuery({
    queryKey: ['catalog', 'collection', handle],
    queryFn: () => catalog.listProducts({ collection: handle, first: 20 }),
  });

  return (
    <PlaceholderScreen
      title={'Collection' + ': ' + handle}
      prototype="#/collection/<id>"
      todo="catalog.listProducts({ collection: handle }) with sort and paging."
      links={(products.data?.items ?? []).map((p) => ({
        label: `${p.vendor} · ${p.title} · ${formatMoney(p.price)}`,
        href: { pathname: '/p/[id]', params: { id: p.handle } },
      }))}
    >
      <Text muted>Source: {catalog.source}</Text>
      {products.isPending ? <Text muted>Loading…</Text> : null}
      {products.isError ? <Text>Could not load: {String(products.error)}</Text> : null}
    </PlaceholderScreen>
  );
}
