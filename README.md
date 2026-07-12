# Badminton and Table Tennis Booking Tracker

A free, simple Next.js + TypeScript app for tracking a college friends group's Saturday court and table bookings.

## Features

- Active Monday-Saturday week view.
- Week automatically moves to the upcoming Monday-Saturday after Saturday 9 PM IST.
- Fixed time slots: `6-7`, `7-8`, `8-9`, `9-10`, `18-19`, `19-20`, `20-21`.
- Badminton courts 1 to 4 and table tennis tables 1 to 4.
- Confirmation image upload to Supabase Storage.
- Duplicate detection for the same date, time slot, sport, and court/table number.
- Realtime table updates when anyone adds a booking.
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

Add this storage policy if uploads from the public anon key are not allowed by default:

```sql
create policy "Allow public confirmation uploads"
on storage.objects
for insert
with check (bucket_id = 'booking-confirmations');

create policy "Allow public confirmation reads"
on storage.objects
for select
using (bucket_id = 'booking-confirmations');

create policy "Allow public delete booking confirmations"
on storage.objects
for delete
to anon
using (bucket_id = 'booking-confirmations');
```

## Delete Policy

Bookings can be deleted without authentication for now. The included schema adds:

```sql
create policy "Allow public delete bookings"
on bookings
for delete
to anon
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
   ```

4. Deploy on the free plan.

No authentication or paid services are required.
