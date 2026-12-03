/**
 * Database types for supabase-js.
 *
 * Hand-written to match supabase/migrations/20261204000000_init.sql because the local stack
 * was not running when this was created. Replace with generated types once Docker is
 * available:  npx supabase@latest start && npm run sb:types
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = { created_at: string; updated_at: string };

/** Insert = Row with the defaulted/generated columns optional. */
type TableDef<Row, Optional extends keyof Row> = {
  Row: Row;
  Insert: Omit<Row, Optional> & Partial<Pick<Row, Optional>>;
  Update: Partial<Row>;
  Relationships: [];
};

export type UserRole = 'customer' | 'staff';
export type ConsignmentStatus =
  | 'submitted'
  | 'received'
  | 'authenticated'
  | 'listed'
  | 'sold'
  | 'paid_out'
  | 'returned'
  | 'rejected';
export type LayawayStatus = 'requested' | 'active' | 'completed' | 'cancelled' | 'forfeited';
export type ViewingStatus = 'requested' | 'confirmed' | 'completed' | 'cancelled';
export type TicketStatus = 'open' | 'pending' | 'resolved';
export type LiveSessionStatus = 'scheduled' | 'live' | 'ended';
export type LiveClaimStatus = 'queued' | 'confirmed' | 'released' | 'sold';

type ProfileRow = Timestamps & {
  id: string;
  role: UserRole;
  full_name: string | null;
  phone: string | null;
  avatar_url: string | null;
};

type ConsignmentRow = Timestamps & {
  id: string;
  user_id: string;
  brand: string;
  item_name: string;
  category: string | null;
  condition: string | null;
  inclusions: string | null;
  flaws: string | null;
  purchase_source: string | null;
  asking_price: number | null;
  payout_method: 'cash' | 'deposit' | 'store_credit' | null;
  photo_paths: string[];
  status: ConsignmentStatus;
  shopify_product_id: string | null;
};

type ConsignmentStatusHistoryRow = Timestamps & {
  id: number;
  consignment_id: string;
  status: ConsignmentStatus;
  note: string | null;
  changed_by: string | null;
};

type LayawayPlanRow = Timestamps & {
  id: string;
  user_id: string;
  shopify_product_id: string;
  shopify_variant_id: string | null;
  agreed_price: number;
  currency: string;
  down_payment: number;
  installments: number;
  note: string | null;
  status: LayawayStatus;
};

type ViewingRow = Timestamps & {
  id: string;
  user_id: string;
  shopify_product_ids: string[];
  preferred_date: string;
  time_slot: string;
  note: string | null;
  status: ViewingStatus;
};

type TicketRow = Timestamps & {
  id: string;
  user_id: string;
  subject: string;
  category: string | null;
  shopify_ref: string | null;
  status: TicketStatus;
};

type TicketMessageRow = Timestamps & {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  from_staff: boolean;
};

type FaqEntryRow = Timestamps & {
  id: string;
  slug: string;
  question: string;
  answer: string;
  keywords: string[];
  published: boolean;
  sort_order: number;
};

type LiveSessionRow = Timestamps & {
  id: string;
  title: string;
  facebook_url: string | null;
  status: LiveSessionStatus;
  started_at: string | null;
  ended_at: string | null;
  created_by: string | null;
};

type LiveClaimRow = Timestamps & {
  id: string;
  session_id: string;
  user_id: string;
  product_ref: string;
  claim_number: number;
  status: LiveClaimStatus;
};

type PushTokenRow = Timestamps & {
  id: string;
  user_id: string;
  token: string;
  platform: 'android' | 'ios';
};

type NotificationRow = Timestamps & {
  id: string;
  user_id: string;
  title: string;
  body: string;
  data: Json;
  read_at: string | null;
};

type Auto = 'id' | 'created_at' | 'updated_at';

export type Database = {
  public: {
    Tables: {
      profiles: TableDef<ProfileRow, 'role' | 'full_name' | 'phone' | 'avatar_url' | 'created_at' | 'updated_at'>;
      consignments: TableDef<
        ConsignmentRow,
        | Auto
        | 'user_id'
        | 'category'
        | 'condition'
        | 'inclusions'
        | 'flaws'
        | 'purchase_source'
        | 'asking_price'
        | 'payout_method'
        | 'photo_paths'
        | 'status'
        | 'shopify_product_id'
      >;
      consignment_status_history: TableDef<ConsignmentStatusHistoryRow, Auto | 'note' | 'changed_by'>;
      layaway_plans: TableDef<
        LayawayPlanRow,
        Auto | 'user_id' | 'shopify_variant_id' | 'currency' | 'down_payment' | 'installments' | 'note' | 'status'
      >;
      viewings: TableDef<ViewingRow, Auto | 'user_id' | 'shopify_product_ids' | 'note' | 'status'>;
      tickets: TableDef<TicketRow, Auto | 'user_id' | 'category' | 'shopify_ref' | 'status'>;
      ticket_messages: TableDef<TicketMessageRow, Auto | 'author_id' | 'from_staff'>;
      faq_entries: TableDef<FaqEntryRow, Auto | 'keywords' | 'published' | 'sort_order'>;
      live_sessions: TableDef<
        LiveSessionRow,
        Auto | 'facebook_url' | 'status' | 'started_at' | 'ended_at' | 'created_by'
      >;
      live_claims: TableDef<LiveClaimRow, Auto | 'status'>;
      push_tokens: TableDef<PushTokenRow, Auto | 'user_id'>;
      notifications: TableDef<NotificationRow, Auto | 'data' | 'read_at'>;
    };
    Views: { [_ in never]: never };
    Functions: {
      is_staff: { Args: never; Returns: boolean };
      claim_item: { Args: { p_session_id: string; p_product_ref: string }; Returns: LiveClaimRow };
    };
    Enums: {
      user_role: UserRole;
      consignment_status: ConsignmentStatus;
      layaway_status: LayawayStatus;
      viewing_status: ViewingStatus;
      ticket_status: TicketStatus;
      live_session_status: LiveSessionStatus;
      live_claim_status: LiveClaimStatus;
    };
    CompositeTypes: { [_ in never]: never };
  };
};
