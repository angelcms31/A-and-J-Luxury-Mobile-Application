import type { PostgrestError } from '@supabase/supabase-js';

import type { Database } from './database.types';

type PublicSchema = Database['public'];

/** Row type of a table: Tables<'consignments'> */
export type Tables<T extends keyof PublicSchema['Tables']> = PublicSchema['Tables'][T]['Row'];
/** Insert payload of a table: TablesInsert<'tickets'> */
export type TablesInsert<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Insert'];
/** Update payload of a table: TablesUpdate<'profiles'> */
export type TablesUpdate<T extends keyof PublicSchema['Tables']> =
  PublicSchema['Tables'][T]['Update'];
/** Enum type: Enums<'consignment_status'> */
export type Enums<T extends keyof PublicSchema['Enums']> = PublicSchema['Enums'][T];

export type Profile = Tables<'profiles'>;

/** Consignment lifecycle in display order (matches the prototype's tracker). */
export const CONSIGNMENT_STEPS: Enums<'consignment_status'>[] = [
  'submitted',
  'received',
  'authenticated',
  'listed',
  'sold',
  'paid_out',
];

/**
 * Unwraps a supabase-js result for TanStack Query: returns data or throws the error.
 *   useQuery({ queryKey: ['tickets'], queryFn: () => unwrap(supabase.from('tickets').select()) })
 */
export async function unwrap<R extends { data: unknown; error: PostgrestError | null }>(
  query: PromiseLike<R>,
): Promise<NonNullable<R['data']>> {
  const { data, error } = await query;
  if (error) throw error;
  if (data === null || data === undefined) throw new Error('No data returned');
  return data as NonNullable<R['data']>;
}

/** Query keys for Supabase data, so invalidation stays consistent across screens. */
export const queryKeys = {
  profile: (userId: string) => ['profile', userId] as const,
  consignments: () => ['consignments'] as const,
  consignment: (id: string) => ['consignments', id] as const,
  layaways: () => ['layaway_plans'] as const,
  viewings: () => ['viewings'] as const,
  tickets: () => ['tickets'] as const,
  ticket: (id: string) => ['tickets', id] as const,
  faq: () => ['faq_entries'] as const,
  notifications: () => ['notifications'] as const,
  liveSessions: () => ['live_sessions'] as const,
};
