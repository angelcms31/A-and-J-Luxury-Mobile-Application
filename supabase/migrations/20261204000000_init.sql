-- A&J Luxury: initial schema for APP-ONLY features.
--
-- Shopify is the source of truth for products, collections, stock, carts and orders.
-- Never copy them into these tables: store only Shopify ids/handles as references
-- (shopify_product_id, product_ref), plus the price agreed for a layaway.
--
-- Security model
--   * RLS on every table. Customers see and write only their own rows; staff see and write all.
--   * RLS cannot restrict columns, so a BEFORE UPDATE trigger (public.protect_columns) rejects
--     changes by non-staff to ownership, status and Shopify reference columns.
--   * INSERT policies pin the initial status, so customers cannot create rows in a later state.
--   * Live claim numbers are assigned server-side by public.claim_item(); clients cannot insert.

-- ============================================================================
-- Types
-- ============================================================================

create type public.user_role as enum ('customer', 'staff');

create type public.consignment_status as enum
  ('submitted', 'received', 'authenticated', 'listed', 'sold', 'paid_out', 'returned', 'rejected');

create type public.layaway_status as enum ('requested', 'active', 'completed', 'cancelled', 'forfeited');

create type public.viewing_status as enum ('requested', 'confirmed', 'completed', 'cancelled');

create type public.ticket_status as enum ('open', 'pending', 'resolved');

create type public.live_session_status as enum ('scheduled', 'live', 'ended');

create type public.live_claim_status as enum ('queued', 'confirmed', 'released', 'sold');

-- ============================================================================
-- Shared trigger functions
-- ============================================================================

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ============================================================================
-- profiles (1:1 with auth.users)
-- ============================================================================

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  role        public.user_role not null default 'customer',
  full_name   text,
  phone       text,
  avatar_url  text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

comment on table public.profiles is 'App profile per auth user. role=staff unlocks the (admin) area.';

-- Staff check used by every policy. SECURITY DEFINER so policies on profiles do not recurse;
-- empty search_path + fully qualified names so it cannot be hijacked.
create function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = (select auth.uid())
      and p.role = 'staff'::public.user_role
  );
$$;

-- Requests that may bypass the column guard: staff, the service_role key (Edge Functions,
-- server scripts), and direct database sessions with no API JWT (migrations, SQL editor).
create function public.is_privileged()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    coalesce(nullif(current_setting('request.jwt.claims', true), ''), '') = ''
    or coalesce((select auth.jwt()) ->> 'role', '') = 'service_role'
    or public.is_staff();
$$;

-- Column guard. Trigger arguments are the column names a non-privileged user may not change.
-- Example: execute function public.protect_columns('user_id', 'status', 'shopify_product_id')
create function public.protect_columns()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  col text;
  old_row jsonb := to_jsonb(old);
  new_row jsonb := to_jsonb(new);
begin
  if public.is_privileged() then
    return new;
  end if;
  foreach col in array tg_argv loop
    if not (old_row ? col) then
      raise exception 'protect_columns: %.% has no column "%"', tg_table_schema, tg_table_name, col;
    end if;
    if new_row -> col is distinct from old_row -> col then
      raise exception 'Only staff can change %.%', tg_table_name, col
        using errcode = '42501'; -- insufficient_privilege
    end if;
  end loop;
  return new;
end;
$$;

-- Create a profile for every new auth user. Role is always 'customer': staff are promoted
-- manually by an existing staff member or in the dashboard (see README).
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.phone);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger profiles_protect before update on public.profiles
  for each row execute function public.protect_columns('id', 'role');

-- ============================================================================
-- consignments + status history
-- ============================================================================

create table public.consignments (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  brand               text not null,
  item_name           text not null,
  category            text,
  condition           text,
  inclusions          text,
  flaws               text,
  purchase_source     text,
  asking_price        numeric(12, 2) check (asking_price is null or asking_price >= 0),
  payout_method       text check (payout_method in ('cash', 'deposit', 'store_credit')),
  -- Storage paths in bucket consignment-photos: '<user_id>/<consignment_id>/<file>'
  photo_paths         text[] not null default '{}',
  status              public.consignment_status not null default 'submitted',
  -- Set by staff once the item is listed in Shopify. Reference only, never a product copy.
  shopify_product_id  text,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index consignments_user_id_idx on public.consignments (user_id);
create index consignments_status_idx on public.consignments (status);

create trigger consignments_updated_at before update on public.consignments
  for each row execute function public.set_updated_at();
create trigger consignments_protect before update on public.consignments
  for each row execute function public.protect_columns('user_id', 'status', 'shopify_product_id');

create table public.consignment_status_history (
  id              bigint generated always as identity primary key,
  consignment_id  uuid not null references public.consignments (id) on delete cascade,
  status          public.consignment_status not null,
  note            text,
  changed_by      uuid references public.profiles (id) on delete set null,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index consignment_status_history_consignment_idx
  on public.consignment_status_history (consignment_id, created_at);

create trigger consignment_status_history_updated_at before update on public.consignment_status_history
  for each row execute function public.set_updated_at();

-- History rows are written only by this trigger (no INSERT policy for clients).
create function public.log_consignment_status()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    insert into public.consignment_status_history (consignment_id, status, changed_by)
    values (new.id, new.status, (select auth.uid()));
  end if;
  return new;
end;
$$;

create trigger consignments_status_history
  after insert or update of status on public.consignments
  for each row execute function public.log_consignment_status();

-- ============================================================================
-- layaway_plans
-- ============================================================================

create table public.layaway_plans (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  shopify_product_id  text not null,
  shopify_variant_id  text,
  -- Price agreed for this plan (what the customer owes), not a catalog copy.
  agreed_price        numeric(12, 2) not null check (agreed_price >= 0),
  currency            text not null default 'PHP',
  down_payment        numeric(12, 2) not null default 0 check (down_payment >= 0),
  installments        smallint not null default 3 check (installments between 1 and 12),
  note                text,
  status              public.layaway_status not null default 'requested',
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

create index layaway_plans_user_id_idx on public.layaway_plans (user_id);

create trigger layaway_plans_updated_at before update on public.layaway_plans
  for each row execute function public.set_updated_at();
create trigger layaway_plans_protect before update on public.layaway_plans
  for each row execute function public.protect_columns(
    'user_id', 'status', 'shopify_product_id', 'shopify_variant_id', 'agreed_price', 'currency');

-- ============================================================================
-- viewings (book a viewing at the showroom)
-- ============================================================================

create table public.viewings (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  shopify_product_ids  text[] not null default '{}',
  preferred_date       date not null,
  time_slot            text not null,
  note                 text,
  status               public.viewing_status not null default 'requested',
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now()
);

create index viewings_user_id_idx on public.viewings (user_id);
create index viewings_date_idx on public.viewings (preferred_date);

create trigger viewings_updated_at before update on public.viewings
  for each row execute function public.set_updated_at();
create trigger viewings_protect before update on public.viewings
  for each row execute function public.protect_columns('user_id', 'status', 'shopify_product_ids');

-- ============================================================================
-- tickets + ticket_messages (support)
-- ============================================================================

create table public.tickets (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  subject     text not null,
  category    text,
  -- Optional link to a Shopify order or product the ticket is about (reference only).
  shopify_ref text,
  status      public.ticket_status not null default 'open',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index tickets_user_id_idx on public.tickets (user_id);
create index tickets_status_idx on public.tickets (status);

create trigger tickets_updated_at before update on public.tickets
  for each row execute function public.set_updated_at();
create trigger tickets_protect before update on public.tickets
  for each row execute function public.protect_columns('user_id', 'status');

create table public.ticket_messages (
  id          uuid primary key default gen_random_uuid(),
  ticket_id   uuid not null references public.tickets (id) on delete cascade,
  author_id   uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  body        text not null check (length(body) between 1 and 5000),
  -- Set by trigger from the author's role, not by the client.
  from_staff  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index ticket_messages_ticket_idx on public.ticket_messages (ticket_id, created_at);

create function public.set_message_from_staff()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.from_staff := exists (
    select 1 from public.profiles p
    where p.id = new.author_id and p.role = 'staff'::public.user_role
  );
  return new;
end;
$$;

create trigger ticket_messages_from_staff before insert on public.ticket_messages
  for each row execute function public.set_message_from_staff();
create trigger ticket_messages_updated_at before update on public.ticket_messages
  for each row execute function public.set_updated_at();

-- ============================================================================
-- faq_entries (answers for the "Ava" assistant)
-- ============================================================================

create table public.faq_entries (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  question    text not null,
  answer      text not null,
  keywords    text[] not null default '{}',
  published   boolean not null default false,
  sort_order  integer not null default 0,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger faq_entries_updated_at before update on public.faq_entries
  for each row execute function public.set_updated_at();

-- ============================================================================
-- live_sessions + live_claims (live selling)
-- ============================================================================

create table public.live_sessions (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  facebook_url  text,
  status        public.live_session_status not null default 'scheduled',
  started_at    timestamptz,
  ended_at      timestamptz,
  created_by    uuid default auth.uid() references public.profiles (id) on delete set null,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create trigger live_sessions_updated_at before update on public.live_sessions
  for each row execute function public.set_updated_at();

create table public.live_claims (
  id            uuid primary key default gen_random_uuid(),
  session_id    uuid not null references public.live_sessions (id) on delete cascade,
  user_id       uuid not null references public.profiles (id) on delete cascade,
  -- What was claimed: a Shopify product id/handle or the on-stream item code. Reference only.
  product_ref   text not null check (length(product_ref) between 1 and 200),
  -- Position in line for this item in this session (1 = first claim). Assigned by claim_item().
  claim_number  integer not null check (claim_number > 0),
  status        public.live_claim_status not null default 'queued',
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- One claim per user per item per session.
  constraint live_claims_one_per_user unique (session_id, product_ref, user_id),
  -- Claim numbers never repeat for an item in a session.
  constraint live_claims_number_unique unique (session_id, product_ref, claim_number)
);

create index live_claims_user_id_idx on public.live_claims (user_id);

create trigger live_claims_updated_at before update on public.live_claims
  for each row execute function public.set_updated_at();

-- The only way customers create claims. Locks the session row so concurrent claims for the
-- same session are numbered one at a time, then assigns the next number for that item.
create function public.claim_item(p_session_id uuid, p_product_ref text)
returns public.live_claims
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := (select auth.uid());
  v_status  public.live_session_status;
  v_next    integer;
  v_claim   public.live_claims;
begin
  if v_user_id is null then
    raise exception 'Log in to claim items' using errcode = '28000';
  end if;

  p_product_ref := btrim(coalesce(p_product_ref, ''));
  if p_product_ref = '' then
    raise exception 'Missing item reference' using errcode = '22023';
  end if;

  select s.status into v_status
  from public.live_sessions s
  where s.id = p_session_id
  for update;

  if not found then
    raise exception 'Live session not found' using errcode = 'P0002';
  end if;
  if v_status <> 'live' then
    raise exception 'This live session is not open for claims' using errcode = '55000';
  end if;

  if exists (
    select 1 from public.live_claims c
    where c.session_id = p_session_id and c.product_ref = p_product_ref and c.user_id = v_user_id
  ) then
    raise exception 'You already claimed this item' using errcode = '23505';
  end if;

  select coalesce(max(c.claim_number), 0) + 1 into v_next
  from public.live_claims c
  where c.session_id = p_session_id and c.product_ref = p_product_ref;

  insert into public.live_claims (session_id, user_id, product_ref, claim_number)
  values (p_session_id, v_user_id, p_product_ref, v_next)
  returning * into v_claim;

  return v_claim;
end;
$$;

-- ============================================================================
-- push_tokens + notifications
-- ============================================================================

create table public.push_tokens (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  token       text not null unique,
  platform    text not null check (platform in ('android', 'ios')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index push_tokens_user_id_idx on public.push_tokens (user_id);

create trigger push_tokens_updated_at before update on public.push_tokens
  for each row execute function public.set_updated_at();
create trigger push_tokens_protect before update on public.push_tokens
  for each row execute function public.protect_columns('user_id');

create table public.notifications (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references public.profiles (id) on delete cascade,
  title       text not null,
  body        text not null,
  -- Deep link and context, e.g. {"href": "/ticket/<id>"}
  data        jsonb not null default '{}',
  read_at     timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index notifications_user_unread_idx on public.notifications (user_id, created_at desc);

create trigger notifications_updated_at before update on public.notifications
  for each row execute function public.set_updated_at();
-- Customers may only mark their notifications read (read_at).
create trigger notifications_protect before update on public.notifications
  for each row execute function public.protect_columns('user_id', 'title', 'body', 'data');

-- ============================================================================
-- Grants (explicit, so this works whether or not the project auto-exposes new tables)
-- ============================================================================

grant usage on schema public to anon, authenticated, service_role;

grant select on public.faq_entries to anon;
grant select, insert, update, delete on all tables in schema public to authenticated, service_role;
grant usage, select on all sequences in schema public to authenticated, service_role;

revoke execute on all functions in schema public from public, anon;
grant execute on function public.is_staff() to authenticated, service_role;
grant execute on function public.is_privileged() to authenticated, service_role;
grant execute on function public.claim_item(uuid, text) to authenticated;
-- anon still needs is_staff() for the faq_entries policy below.
grant execute on function public.is_staff() to anon;

-- ============================================================================
-- Row Level Security
-- ============================================================================

alter table public.profiles                    enable row level security;
alter table public.consignments                enable row level security;
alter table public.consignment_status_history  enable row level security;
alter table public.layaway_plans               enable row level security;
alter table public.viewings                    enable row level security;
alter table public.tickets                     enable row level security;
alter table public.ticket_messages             enable row level security;
alter table public.faq_entries                 enable row level security;
alter table public.live_sessions               enable row level security;
alter table public.live_claims                 enable row level security;
alter table public.push_tokens                 enable row level security;
alter table public.notifications               enable row level security;

-- profiles: own row; staff all. Inserts come from the auth trigger only.
create policy "profiles: read own or staff" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()));
create policy "profiles: update own or staff" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()) or (select public.is_staff()))
  with check (id = (select auth.uid()) or (select public.is_staff()));

-- consignments
create policy "consignments: read own or staff" on public.consignments
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "consignments: customer creates own, as submitted" on public.consignments
  for insert to authenticated
  with check (
    (select public.is_staff())
    or (user_id = (select auth.uid()) and status = 'submitted' and shopify_product_id is null)
  );
-- Customers can edit only while the row is still submitted; afterwards only staff.
create policy "consignments: update own while submitted, or staff" on public.consignments
  for update to authenticated
  using ((user_id = (select auth.uid()) and status = 'submitted') or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "consignments: staff delete" on public.consignments
  for delete to authenticated
  using ((select public.is_staff()));

-- consignment_status_history: read only (written by trigger)
create policy "status history: read own or staff" on public.consignment_status_history
  for select to authenticated
  using (
    (select public.is_staff())
    or exists (
      select 1 from public.consignments c
      where c.id = consignment_id and c.user_id = (select auth.uid())
    )
  );

-- layaway_plans
create policy "layaway: read own or staff" on public.layaway_plans
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "layaway: customer requests own" on public.layaway_plans
  for insert to authenticated
  with check (
    (select public.is_staff())
    or (user_id = (select auth.uid()) and status = 'requested')
  );
-- Customers can edit only while the row is still requested; afterwards only staff.
create policy "layaway: update own while requested, or staff" on public.layaway_plans
  for update to authenticated
  using ((user_id = (select auth.uid()) and status = 'requested') or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "layaway: staff delete" on public.layaway_plans
  for delete to authenticated
  using ((select public.is_staff()));

-- viewings
create policy "viewings: read own or staff" on public.viewings
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "viewings: customer requests own" on public.viewings
  for insert to authenticated
  with check (
    (select public.is_staff())
    or (user_id = (select auth.uid()) and status = 'requested')
  );
-- Customers can edit only while the row is still requested; afterwards only staff.
create policy "viewings: update own while requested, or staff" on public.viewings
  for update to authenticated
  using ((user_id = (select auth.uid()) and status = 'requested') or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "viewings: staff delete" on public.viewings
  for delete to authenticated
  using ((select public.is_staff()));

-- tickets
create policy "tickets: read own or staff" on public.tickets
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "tickets: customer opens own" on public.tickets
  for insert to authenticated
  with check (
    (select public.is_staff())
    or (user_id = (select auth.uid()) and status = 'open')
  );
create policy "tickets: update own or staff" on public.tickets
  for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "tickets: staff delete" on public.tickets
  for delete to authenticated
  using ((select public.is_staff()));

-- ticket_messages: visible to the ticket owner and staff; customers post on their own tickets
-- as themselves; messages are immutable for customers.
create policy "ticket messages: read own ticket or staff" on public.ticket_messages
  for select to authenticated
  using (
    (select public.is_staff())
    or exists (
      select 1 from public.tickets t
      where t.id = ticket_id and t.user_id = (select auth.uid())
    )
  );
create policy "ticket messages: post on own ticket or staff" on public.ticket_messages
  for insert to authenticated
  with check (
    author_id = (select auth.uid())
    and (
      (select public.is_staff())
      or exists (
        select 1 from public.tickets t
        where t.id = ticket_id and t.user_id = (select auth.uid())
      )
    )
  );
create policy "ticket messages: staff update" on public.ticket_messages
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
create policy "ticket messages: staff delete" on public.ticket_messages
  for delete to authenticated
  using ((select public.is_staff()));

-- faq_entries: everyone (guests too) reads published entries; staff manage.
create policy "faq: read published" on public.faq_entries
  for select to anon, authenticated
  using (published or (select public.is_staff()));
create policy "faq: staff insert" on public.faq_entries
  for insert to authenticated
  with check ((select public.is_staff()));
create policy "faq: staff update" on public.faq_entries
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
create policy "faq: staff delete" on public.faq_entries
  for delete to authenticated
  using ((select public.is_staff()));

-- live_sessions: signed-in users read; staff manage.
create policy "live sessions: signed-in read" on public.live_sessions
  for select to authenticated
  using (true);
create policy "live sessions: staff insert" on public.live_sessions
  for insert to authenticated
  with check ((select public.is_staff()));
create policy "live sessions: staff update" on public.live_sessions
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
create policy "live sessions: staff delete" on public.live_sessions
  for delete to authenticated
  using ((select public.is_staff()));

-- live_claims: customers read their own; create only via claim_item(); staff manage.
create policy "live claims: read own or staff" on public.live_claims
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "live claims: staff insert" on public.live_claims
  for insert to authenticated
  with check ((select public.is_staff()));
create policy "live claims: staff update" on public.live_claims
  for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));
create policy "live claims: staff delete" on public.live_claims
  for delete to authenticated
  using ((select public.is_staff()));

-- push_tokens: own rows only; staff can read (to send pushes from the dashboard later).
create policy "push tokens: read own or staff" on public.push_tokens
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "push tokens: register own" on public.push_tokens
  for insert to authenticated
  with check (user_id = (select auth.uid()));
create policy "push tokens: update own" on public.push_tokens
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));
create policy "push tokens: delete own or staff" on public.push_tokens
  for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

-- notifications: customers read and mark read their own; staff create and manage.
create policy "notifications: read own or staff" on public.notifications
  for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "notifications: staff insert" on public.notifications
  for insert to authenticated
  with check ((select public.is_staff()));
create policy "notifications: update own or staff" on public.notifications
  for update to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()))
  with check (user_id = (select auth.uid()) or (select public.is_staff()));
create policy "notifications: delete own or staff" on public.notifications
  for delete to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

-- ============================================================================
-- Storage: consignment photos (private). Path: '<user_id>/<consignment_id>/<file>'
-- ============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'consignment-photos', 'consignment-photos', false, 10485760,
  array['image/jpeg', 'image/png', 'image/heic', 'image/webp']
)
on conflict (id) do nothing;

create policy "consignment photos: read own or staff" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'consignment-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );
create policy "consignment photos: upload own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'consignment-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );
create policy "consignment photos: update own or staff" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'consignment-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );
create policy "consignment photos: delete own or staff" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'consignment-photos'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select public.is_staff()))
  );

-- ============================================================================
-- Realtime (postgres_changes respects RLS)
-- ============================================================================

alter publication supabase_realtime add table
  public.live_sessions,
  public.live_claims,
  public.notifications,
  public.ticket_messages;
