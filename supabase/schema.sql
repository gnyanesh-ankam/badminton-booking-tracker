create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  week_start_date date not null,
  booking_date date not null,
  day_name text not null,
  time_slot text not null,
  sport text not null default 'Badminton' constraint bookings_sport_check check (sport in ('Badminton', 'Table Tennis')),
  court_number integer not null,
  user_name text,
  image_url text not null,
  created_at timestamptz default now()
);

alter table public.bookings
  add column if not exists sport text not null default 'Badminton';

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'bookings_sport_check'
  ) then
    alter table public.bookings
      add constraint bookings_sport_check check (sport in ('Badminton', 'Table Tennis'));
  end if;
end $$;

create index if not exists bookings_week_start_date_idx
  on public.bookings (week_start_date);

create index if not exists bookings_duplicate_lookup_idx
  on public.bookings (booking_date, time_slot, court_number);

create index if not exists bookings_sport_duplicate_lookup_idx
  on public.bookings (booking_date, time_slot, sport, court_number);

alter table public.bookings enable row level security;

drop policy if exists "Allow public read bookings" on public.bookings;
create policy "Allow public read bookings"
  on public.bookings
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow public insert bookings" on public.bookings;
drop policy if exists "Allow authenticated insert bookings" on public.bookings;
create policy "Allow authenticated insert bookings"
  on public.bookings
  for insert
  to authenticated
  with check (true);

drop policy if exists "Allow public delete bookings" on public.bookings;
drop policy if exists "Allow authenticated delete bookings" on public.bookings;
create policy "Allow authenticated delete bookings"
  on public.bookings
  for delete
  to authenticated
  using (true);

drop policy if exists "Allow public confirmation reads" on storage.objects;
create policy "Allow public confirmation reads"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'booking-confirmations');

drop policy if exists "Allow public confirmation uploads" on storage.objects;
drop policy if exists "Allow authenticated confirmation uploads" on storage.objects;
create policy "Allow authenticated confirmation uploads"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'booking-confirmations');

drop policy if exists "Allow public delete booking confirmations" on storage.objects;
drop policy if exists "Allow authenticated delete booking confirmations" on storage.objects;
create policy "Allow authenticated delete booking confirmations"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'booking-confirmations');

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'bookings'
  ) then
    alter publication supabase_realtime add table public.bookings;
  end if;
end $$;
