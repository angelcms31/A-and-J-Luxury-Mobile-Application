// Shopify webhook receiver (stub).
//
// Shopify calls this URL directly, so it carries no Supabase JWT or API key:
// `verify_jwt` is false for this function in supabase/config.jsonc, and every request is
// authenticated by the X-Shopify-Hmac-Sha256 signature instead.
//
// Topics to subscribe in Shopify admin (Settings > Notifications > Webhooks, format JSON):
//   products/update, inventory_levels/update, orders/create
// URL: https://<project-ref>.supabase.co/functions/v1/shopify-webhook
//
// Rule: Shopify is the source of truth for catalog + orders. This function must never copy
// products or orders into Supabase. Later it may trigger app-only side effects
// (e.g. notify a consignor when their listed item sells, mark a live claim as sold).

import '@supabase/functions-js/edge-runtime.d.ts';

const HANDLED_TOPICS = new Set(['products/update', 'inventory_levels/update', 'orders/create']);

const encoder = new TextEncoder();

/** HMAC-SHA256 of the raw body with the webhook secret. */
async function sign(secret: string, body: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, body));
}

function base64ToBytes(value: string): Uint8Array | null {
  try {
    const bin = atob(value.trim());
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

/** Compares in time that depends only on the length, not on where the bytes differ. */
function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i]! ^ b[i]!;
  return diff === 0;
}

const text = (status: number, body: string) =>
  new Response(body, { status, headers: { 'content-type': 'text/plain' } });

Deno.serve(async (req) => {
  if (req.method !== 'POST') return text(405, 'method not allowed');

  const secret = Deno.env.get('SHOPIFY_WEBHOOK_SECRET');
  if (!secret) {
    console.error('[shopify-webhook] SHOPIFY_WEBHOOK_SECRET is not set');
    return text(500, 'not configured');
  }

  // Read the body exactly once, as raw bytes: the HMAC is over the unparsed body.
  const raw = new Uint8Array(await req.arrayBuffer());

  const received = base64ToBytes(req.headers.get('x-shopify-hmac-sha256') ?? '');
  const expected = await sign(secret, raw);
  if (!received || !timingSafeEqual(received, expected)) {
    console.warn('[shopify-webhook] HMAC mismatch, rejecting');
    return text(401, 'unauthorized');
  }

  const topic = req.headers.get('x-shopify-topic') ?? '';
  const meta = {
    topic,
    shop: req.headers.get('x-shopify-shop-domain'),
    webhookId: req.headers.get('x-shopify-webhook-id'),
    triggeredAt: req.headers.get('x-shopify-triggered-at'),
  };

  if (!HANDLED_TOPICS.has(topic)) {
    console.log('[shopify-webhook] ignored topic', meta);
    return text(200, 'ignored');
  }

  let payload: Record<string, unknown>;
  try {
    payload = JSON.parse(new TextDecoder().decode(raw));
  } catch {
    return text(400, 'invalid json');
  }

  // Log ids only. Order payloads contain customer personal data: never log them whole.
  switch (topic) {
    case 'products/update':
      console.log('[shopify-webhook] product updated', {
        ...meta,
        productId: payload.admin_graphql_api_id ?? payload.id,
        handle: payload.handle,
        status: payload.status,
      });
      break;
    case 'inventory_levels/update':
      console.log('[shopify-webhook] inventory changed', {
        ...meta,
        inventoryItemId: payload.inventory_item_id,
        locationId: payload.location_id,
        available: payload.available,
      });
      break;
    case 'orders/create':
      console.log('[shopify-webhook] order created', {
        ...meta,
        orderId: payload.admin_graphql_api_id ?? payload.id,
        orderName: payload.name,
        financialStatus: payload.financial_status,
        lineItemCount: Array.isArray(payload.line_items) ? payload.line_items.length : 0,
      });
      break;
  }

  // TODO: app-only side effects (notifications to consignors / live claimers). Respond fast:
  // Shopify retries if it gets no 2xx within 5 seconds.
  return text(200, 'ok');
});
