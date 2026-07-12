# Campus Sports Booking Tracker

Manage weekly campus sports facility bookings in one shared place.

## Features

- Active Monday-Saturday week view.
- Week automatically moves to the upcoming Monday-Saturday after Saturday 9 PM IST.
- Fixed time slots: `6-7`, `7-8`, `8-9`, `9-10`, `18-19`, `19-20`, `20-21`.
- Badminton courts 1 to 4 and table tennis tables 1 to 4.
- Confirmation image upload to Supabase Storage.
- Duplicate detection for the same date, time slot, sport, and court/table number.
- Realtime table updates when anyone adds a booking.
- Public booking table and confirmation image viewing.
- Member login for adding and deleting bookings.
- Mobile-friendly table with horizontal scroll.

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create `.env.local`:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_GROUP_LOGIN_EMAIL=group-member-login@example.com
   ```

3. Run the app:

   ```bash
   npm run dev
   ```

4. Open `http://localhost:3000`.

## Supabase Database

Run the SQL in `supabase/schema.sql` from the Supabase SQL editor.

The app uses this table:

```sql
create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  week_start_date date not null,
  booking_date date not null,
  day_name text not null,
  time_slot text not null,
  sport text not null default 'Badminton',
  court_number integer not null,
  user_name text,
  image_url text not null,
  created_at timestamptz default now()
);
```

## Supabase Storage

Create a storage bucket named:

```text
booking-confirmations
```

Make it public so uploaded confirmation images can be shown in the app.

The included schema keeps image reads public and allows image uploads/deletes only for authenticated members:

```sql
create policy "Allow public confirmation reads"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'booking-confirmations');

create policy "Allow authenticated confirmation uploads"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'booking-confirmations');

create policy "Allow authenticated delete booking confirmations"
on storage.objects
for delete
to authenticated
using (bucket_id = 'booking-confirmations');
```

## Member Login

Create one Supabase Auth user manually for the group. Put that user's email in `NEXT_PUBLIC_GROUP_LOGIN_EMAIL`.

Do not store the password in code, GitHub, `.env.local`, or Vercel environment variables. Members enter the password in the app.

The app uses browser `sessionStorage` for Supabase Auth, so login survives page refreshes during the current browser session and ends when the browser session closes.

## Booking Policies

Bookings are publicly readable. Insert and delete require an authenticated Supabase Auth session:

```sql
create policy "Allow public read bookings"
on public.bookings
for select
to anon, authenticated
using (true);

create policy "Allow authenticated insert bookings"
on public.bookings
for insert
to authenticated
with check (true);

create policy "Allow authenticated delete bookings"
on public.bookings
for delete
to authenticated
using (true);
```

## Enable Realtime

In Supabase:

1. Go to **Database > Replication**.
2. Enable realtime for the `bookings` table.

The included SQL also runs:

```sql
alter publication supabase_realtime add table public.bookings;
```

If Supabase says the table is already a member of the publication, you can ignore that message.

## Vercel Deployment

1. Push this project to GitHub.
2. Import the repo in Vercel.
3. Add these environment variables in Vercel project settings:

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-project-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   NEXT_PUBLIC_GROUP_LOGIN_EMAIL=group-member-login@example.com
   ```

4. Deploy on the free plan.

No paid services are required.
