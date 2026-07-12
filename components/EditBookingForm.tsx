"use client";

import { FormEvent, useMemo, useRef, useState } from "react";
import {
  COURTS,
  DAYS,
  SPORTS,
  STORAGE_BUCKET,
  TIME_SLOTS,
  type CourtNumber,
  type DayName,
  type Sport,
  type TimeSlot
} from "@/lib/constants";
import { getDateForDay } from "@/lib/dates";
import { supabase } from "@/lib/supabase";

type EditBookingFormProps = {
  weekStartDate: string;
  onSubmitted: () => Promise<void>;
};

type FormStatus = {
  type: "success" | "error" | "idle";
  message: string;
};

export function EditBookingForm({ weekStartDate, onSubmitted }: EditBookingFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [dayName, setDayName] = useState<DayName>("Monday");
  const [timeSlot, setTimeSlot] = useState<TimeSlot>("6-7");
  const [sport, setSport] = useState<Sport>("Badminton");
  const [courtNumber, setCourtNumber] = useState<CourtNumber>(1);
  const [userName, setUserName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<FormStatus>({ type: "idle", message: "" });

  const bookingDate = useMemo(() => getDateForDay(weekStartDate, dayName), [dayName, weekStartDate]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!supabase) {
      setStatus({ type: "error", message: "Supabase environment variables are not configured." });
      return;
    }

    if (!imageFile) {
      setStatus({ type: "error", message: "Please upload a confirmation image." });
      return;
    }

    setIsSubmitting(true);
    setStatus({ type: "idle", message: "" });

    try {
      const {
        data: { session }
      } = await supabase.auth.getSession();

      if (!session) {
        setStatus({ type: "error", message: "Please log in as a member before adding a booking." });
        return;
      }

      const extension = imageFile.name.split(".").pop() || "jpg";
      const filePath = `${weekStartDate}/${bookingDate}-${timeSlot}-court-${courtNumber}-${crypto.randomUUID()}.${extension}`;

      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(filePath, imageFile, {
          cacheControl: "3600",
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      const {
        data: { publicUrl }
      } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(filePath);

      const { error: insertError } = await supabase.from("bookings").insert({
        week_start_date: weekStartDate,
        booking_date: bookingDate,
        day_name: dayName,
        time_slot: timeSlot,
        sport,
        court_number: courtNumber,
        user_name: userName.trim() || null,
        image_url: publicUrl
      });

      if (insertError) {
        throw insertError;
      }

      setUserName("");
      setImageFile(null);
      formRef.current?.reset();
      setDayName("Monday");
      setTimeSlot("6-7");
      setSport("Badminton");
      setCourtNumber(1);
      setStatus({ type: "success", message: "Booking saved. The table will update live." });
      await onSubmitted();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong while saving.";
      setStatus({ type: "error", message });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
      <div className="mb-4">
        <h2 className="text-xl font-semibold text-ink">Edit Booking</h2>
        <p className="mt-1 text-sm text-slate-600">Selected date: {bookingDate}</p>
      </div>

      <form ref={formRef} onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          Day
          <select
            value={dayName}
            onChange={(event) => setDayName(event.target.value as DayName)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {DAYS.map((day) => (
              <option key={day} value={day}>
                {day}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          Time slot
          <select
            value={timeSlot}
            onChange={(event) => setTimeSlot(event.target.value as TimeSlot)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {TIME_SLOTS.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          Sport
          <select
            value={sport}
            onChange={(event) => {
              setSport(event.target.value as Sport);
              setCourtNumber(1);
            }}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {SPORTS.map((sportOption) => (
              <option key={sportOption} value={sportOption}>
                {sportOption}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          {sport === "Table Tennis" ? "Table number" : "Court number"}
          <select
            value={courtNumber}
            onChange={(event) => setCourtNumber(Number(event.target.value) as CourtNumber)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            {COURTS.map((number) => (
              <option key={number} value={number}>
                {sport === "Table Tennis" ? "Table" : "Court"} {number}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700">
          User name
          <input
            type="text"
            value={userName}
            onChange={(event) => setUserName(event.target.value)}
            placeholder="Optional"
            className="rounded-md border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </label>

        <label className="flex flex-col gap-2 text-sm font-medium text-slate-700 sm:col-span-2">
          Confirmation image
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setImageFile(event.target.files?.[0] ?? null)}
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 file:mr-3 file:rounded-md file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-slate-700"
          />
        </label>

        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-300"
          >
            {isSubmitting ? "Saving..." : "Submit Booking"}
          </button>

          {status.message ? (
            <p className={`text-sm ${status.type === "success" ? "text-green-700" : "text-red-700"}`}>{status.message}</p>
          ) : null}
        </div>
      </form>
    </section>
  );
}
