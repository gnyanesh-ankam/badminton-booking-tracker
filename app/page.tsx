"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BookingModal } from "@/components/BookingModal";
import { BookingTable } from "@/components/BookingTable";
import { EditBookingForm } from "@/components/EditBookingForm";
import { MemberLogin } from "@/components/MemberLogin";
import { useMemberAuth } from "@/hooks/useMemberAuth";
import { getActiveWeekStart, getWeekDays } from "@/lib/dates";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import type { Booking, BookingGroup } from "@/lib/types";

export default function Home() {
  const [weekStartDate, setWeekStartDate] = useState(() => getActiveWeekStart());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<BookingGroup | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const { isAuthenticated, isAuthLoading } = useMemberAuth();

  const weekDays = useMemo(() => getWeekDays(weekStartDate), [weekStartDate]);
  const weekEndLabel = weekDays[weekDays.length - 1]?.label;

  const loadBookings = useCallback(async () => {
    if (!supabase) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setErrorMessage("");

    const { data, error } = await supabase
      .from("bookings")
      .select("*")
      .eq("week_start_date", weekStartDate)
      .order("booking_date", { ascending: true })
      .order("time_slot", { ascending: true })
      .order("court_number", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      setErrorMessage(error.message);
      setBookings([]);
    } else {
      setBookings((data ?? []) as Booking[]);
    }

    setIsLoading(false);
  }, [weekStartDate]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      const latestWeekStart = getActiveWeekStart();
      setWeekStartDate((current) => (current === latestWeekStart ? current : latestWeekStart));
    }, 60 * 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (!supabase) {
      return;
    }

    const client = supabase;
    const channel = client
      .channel(`bookings-week-${weekStartDate}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "bookings",
          filter: `week_start_date=eq.${weekStartDate}`
        },
        () => {
          loadBookings();
        }
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [loadBookings, weekStartDate]);

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-7xl flex-col gap-6">
        <header className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-slate-200">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <h1 className="text-2xl font-bold text-ink sm:text-3xl">Campus Sports Booking Tracker</h1>
              <p className="mt-2 text-sm text-slate-600">
                Manage weekly campus sports facility bookings in one shared place.
              </p>
            </div>
            <div className="rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-700">
              {weekDays[0]?.label} to {weekEndLabel}
            </div>
          </div>
        </header>

        {!isSupabaseConfigured ? (
          <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
            Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
            <code>.env.local</code> to connect the tracker.
          </div>
        ) : null}

        {errorMessage ? (
          <div className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800">{errorMessage}</div>
        ) : null}

        <BookingTable bookings={bookings} weekDays={weekDays} isLoading={isLoading} onSelectGroup={setSelectedGroup} />
        <MemberLogin isAuthenticated={isAuthenticated} isAuthLoading={isAuthLoading} />
        {isAuthenticated ? <EditBookingForm weekStartDate={weekStartDate} onSubmitted={loadBookings} /> : null}
      </div>

      <BookingModal
        group={selectedGroup}
        isAuthenticated={isAuthenticated}
        onClose={() => setSelectedGroup(null)}
        onDeleted={loadBookings}
      />
    </main>
  );
}
