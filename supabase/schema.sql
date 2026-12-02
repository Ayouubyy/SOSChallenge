-- Ticket de merci: database setup. Safe to run more than once.
-- What is kept: the donation amount, a one-way fingerprint of the receipt, an optional family code.
-- No photo, no name, no store, no receipt text.

create table if not exists public.families (
  code text primary key check (code ~ '^[A-HJ-NP-Z2-9]{6}$'),
  created_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  fingerprint text not null unique,            -- blocks a second thank-you for the same receipt
  amount_millimes integer not null check (amount_millimes between 100 and 1000000),
  claim_hash text not null,                    -- lets only the scanning phone link the gift to a family
  family_code text references public.families(code),
  created_at timestamptz not null default now()
);

create index if not exists donations_family_idx on public.donations(family_code);

-- Holds only the SHA-256 hash of the server's gate secret (DB_GATE_SECRET), never the secret itself.
create table if not exists public.app_gate (
  id boolean primary key default true check (id),
  secret_hash text not null
);

-- Row level security with no policy: no key, public or not, can read or write these tables directly.
alter table public.families enable row level security;
alter table public.donations enable row level security;
alter table public.app_gate enable row level security;

-- Everything goes through the functions below. Each one first checks the gate secret that only the
-- web server knows, so holding the project's public key alone is not enough to call them usefully.
create or replace function public.tdm_gate_ok(p_gate text)
returns boolean language sql stable security definer set search_path = public
as $$
  select exists (
    select 1 from public.app_gate
    where secret_hash = encode(sha256(convert_to(coalesce(p_gate, ''), 'UTF8')), 'hex')
  )
$$;

-- Returns the new donation id, or null when this receipt was already thanked.
create or replace function public.tdm_redeem(p_gate text, p_fingerprint text, p_amount integer, p_claim_hash text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.donations (fingerprint, amount_millimes, claim_hash)
  values (p_fingerprint, p_amount, p_claim_hash)
  on conflict (fingerprint) do nothing
  returning id into v_id;
  return v_id;
end $$;

create or replace function public.tdm_total(p_gate text)
returns bigint language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return (select coalesce(sum(amount_millimes), 0)::bigint from public.donations);
end $$;

-- Returns false when the code is already taken.
create or replace function public.tdm_family_create(p_gate text, p_code text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_code text;
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.families (code) values (p_code) on conflict (code) do nothing returning code into v_code;
  return v_code is not null;
end $$;

create or replace function public.tdm_family_exists(p_gate text, p_code text)
returns boolean language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return exists (select 1 from public.families where code = p_code);
end $$;

-- Only the phone that scanned the receipt holds the claim token whose hash is checked here.
create or replace function public.tdm_family_attach(p_gate text, p_id uuid, p_claim_hash text, p_code text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.donations set family_code = p_code
  where id = p_id and claim_hash = p_claim_hash
    and exists (select 1 from public.families where code = p_code)
  returning id into v_id;
  return v_id is not null;
end $$;

create or replace function public.tdm_family_total(p_gate text, p_code text)
returns table (total bigint, tickets bigint) language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select coalesce(sum(d.amount_millimes), 0)::bigint, count(*)::bigint
    from public.donations d where d.family_code = p_code;
end $$;

revoke all on function public.tdm_gate_ok(text) from public, anon, authenticated;
revoke all on function public.tdm_redeem(text, text, integer, text) from public;
revoke all on function public.tdm_total(text) from public;
revoke all on function public.tdm_family_create(text, text) from public;
revoke all on function public.tdm_family_exists(text, text) from public;
revoke all on function public.tdm_family_attach(text, uuid, text, text) from public;
revoke all on function public.tdm_family_total(text, text) from public;

grant execute on function public.tdm_redeem(text, text, integer, text) to anon, authenticated, service_role;
grant execute on function public.tdm_total(text) to anon, authenticated, service_role;
grant execute on function public.tdm_family_create(text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_family_exists(text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_family_attach(text, uuid, text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_family_total(text, text) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------------------------
-- Optional accounts: a chosen name and a password hash. No email, no phone number.
-- ---------------------------------------------------------------------------------------------
create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  name_key text not null unique check (char_length(name_key) between 3 and 24),
  display_name text not null check (char_length(display_name) between 3 and 24),
  pass_hash text not null,
  created_at timestamptz not null default now()
);

-- A session is found by the hash of its token: the token itself lives only in the visitor's cookie.
create table if not exists public.sessions (
  token_hash text primary key,
  account_id uuid not null references public.accounts(id) on delete cascade,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists sessions_account_idx on public.sessions(account_id);

alter table public.donations add column if not exists account_id uuid references public.accounts(id) on delete set null;
alter table public.donations add column if not exists items text check (items is null or items ~ '^[a-z,]{0,120}$');
create index if not exists donations_account_idx on public.donations(account_id);

alter table public.accounts enable row level security;
alter table public.sessions enable row level security;

-- Returns the new account id, or null when the name is already taken.
create or replace function public.tdm_account_create(p_gate text, p_key text, p_name text, p_hash text)
returns uuid language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  insert into public.accounts (name_key, display_name, pass_hash) values (p_key, p_name, p_hash)
  on conflict (name_key) do nothing returning id into v_id;
  return v_id;
end $$;

create or replace function public.tdm_account_auth(p_gate text, p_key text)
returns table (id uuid, display_name text, pass_hash text) language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query select a.id, a.display_name, a.pass_hash from public.accounts a where a.name_key = p_key;
end $$;

create or replace function public.tdm_session_create(p_gate text, p_account uuid, p_token_hash text, p_days integer)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from public.sessions s where s.expires_at < now();
  insert into public.sessions (token_hash, account_id, expires_at)
  values (p_token_hash, p_account, now() + make_interval(days => least(greatest(p_days, 1), 60)));
end $$;

create or replace function public.tdm_session_account(p_gate text, p_token_hash text)
returns table (id uuid, display_name text) language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select a.id, a.display_name from public.sessions s join public.accounts a on a.id = s.account_id
    where s.token_hash = p_token_hash and s.expires_at > now();
end $$;

create or replace function public.tdm_session_delete(p_gate text, p_token_hash text)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from public.sessions s where s.token_hash = p_token_hash;
end $$;

-- Only the phone that scanned the receipt holds the claim token whose hash is checked here.
create or replace function public.tdm_account_attach(p_gate text, p_account uuid, p_id uuid, p_claim_hash text, p_items text)
returns boolean language plpgsql security definer set search_path = public
as $$
declare v_id uuid;
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  update public.donations d set account_id = p_account, items = coalesce(p_items, d.items)
  where d.id = p_id and d.claim_hash = p_claim_hash
    and (d.account_id is null or d.account_id = p_account)
    and exists (select 1 from public.accounts a where a.id = p_account)
  returning d.id into v_id;
  return v_id is not null;
end $$;

create or replace function public.tdm_account_donations(p_gate text, p_account uuid)
returns table (id uuid, amount_millimes integer, items text, created_at timestamptz) language plpgsql stable security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  return query
    select d.id, d.amount_millimes, d.items, d.created_at from public.donations d
    where d.account_id = p_account order by d.created_at limit 200;
end $$;

-- Deleting an account removes its sessions and unlinks its gifts (the bus total keeps them).
create or replace function public.tdm_account_delete(p_gate text, p_account uuid)
returns void language plpgsql security definer set search_path = public
as $$
begin
  if not public.tdm_gate_ok(p_gate) then raise exception 'forbidden' using errcode = '42501'; end if;
  delete from public.accounts a where a.id = p_account;
end $$;

revoke all on function public.tdm_account_create(text, text, text, text) from public;
revoke all on function public.tdm_account_auth(text, text) from public;
revoke all on function public.tdm_session_create(text, uuid, text, integer) from public;
revoke all on function public.tdm_session_account(text, text) from public;
revoke all on function public.tdm_session_delete(text, text) from public;
revoke all on function public.tdm_account_attach(text, uuid, uuid, text, text) from public;
revoke all on function public.tdm_account_donations(text, uuid) from public;
revoke all on function public.tdm_account_delete(text, uuid) from public;

grant execute on function public.tdm_account_create(text, text, text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_account_auth(text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_session_create(text, uuid, text, integer) to anon, authenticated, service_role;
grant execute on function public.tdm_session_account(text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_session_delete(text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_account_attach(text, uuid, uuid, text, text) to anon, authenticated, service_role;
grant execute on function public.tdm_account_donations(text, uuid) to anon, authenticated, service_role;
grant execute on function public.tdm_account_delete(text, uuid) to anon, authenticated, service_role;

-- Last step, run separately with your own value:
--   insert into public.app_gate (secret_hash) values ('<sha256 hex of DB_GATE_SECRET>')
--   on conflict (id) do update set secret_hash = excluded.secret_hash;
