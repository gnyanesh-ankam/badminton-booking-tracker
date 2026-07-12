"use client";

import { useState } from "react";
import { STORAGE_BUCKET } from "@/lib/constants";
import { getBookingSport, getResourceLabel, getResourceName } from "@/lib/bookings";
import { supabase } from "@/lib/supabase";
import type { BookingGroup } from "@/lib/types";

type BookingModalProps = {
  group: BookingGroup | null;
  isAuthenticated: boolean;
  onClose: () => void;
  onDeleted: () => Promise<void>;
};

function getStoragePathFromPublicUrl(imageUrl: string) {
  const marker = `/storage/v1/object/public/${STORAGE_BUCKET}/`;
  const markerIndex = imageUrl.indexOf(marker);

  if (markerIndex === -1) {
    return null;
  }

  const pathWithQuery = imageUrl.slice(markerIndex + marker.length);
  const [path] = pathWithQuery.split("?");

  return decodeURIComponent(path);
}

function formatCreatedAt(createdAt: string | null | undefined) {
  if (!createdAt) {
    return null;
  }

  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(createdAt));
}

export function BookingModal({ group, isAuthenticated, onClose, onDeleted }: BookingModalProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState("");

  if (!group) {
    return null;
  }

  async function handleDelete(bookingId: string, imageUrl: string) {
    if (!supabase) {
      setErrorMessage("Supabase environment variables are not configured.");
      return;
    }

    const {
      data: { session }
    } = await supabase.auth.getSession();

    if (!session) {
      setErrorMessage("Please log in as a member before deleting a booking.");
      return;
    }

    const confirmed = window.confirm("Are you sure you want to delete this booking?");

    if (!confirmed) {
      return;
    }

    setDeletingId(bookingId);
    setErrorMessage("");

    const { error: deleteError } = await supabase.from("bookings").delete().eq("id", bookingId);

    if (deleteError) {
      setErrorMessage(deleteError.message);
      setDeletingId(null);
      return;
    }

    const storagePath = getStoragePathFromPublicUrl(imageUrl);

    if (storagePath) {
      const { error: storageError } = await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);

      if (storageError) {
        console.warn("Booking row was deleted, but confirmation image cleanup failed.", storageError);
      }
    }

    setDeletingId(null);
    await onDeleted();
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white shadow-xl">
        <div className="sticky top-0 flex items-start justify-between gap-4 border-b border-slate-200 bg-white p-4">
          <div>
            {group.isDuplicate ? (
              <p className="mb-2 inline-flex rounded bg-red-100 px-2 py-1 text-sm font-bold uppercase tracking-wide text-red-700">
                Duplicate
              </p>
            ) : null}
            <h3 className="text-lg font-semibold text-ink">
              {getResourceLabel(group.sport, group.courtNumber)} confirmation
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {group.dayName}, {group.bookingDate} - {group.timeSlot}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Close
          </button>
        </div>

        <div className="space-y-5 p-4">
          {errorMessage ? (
            <div className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800">{errorMessage}</div>
          ) : null}

          {group.bookings.map((booking, index) => {
            const createdAt = formatCreatedAt(booking.created_at);
            const sport = getBookingSport(booking);

            return (
              <div key={booking.id} className="rounded-lg border border-slate-200 p-3">
                <div className="mb-3 flex flex-wrap items-start justify-between gap-3 text-sm text-slate-600">
                  <div className="space-y-1">
                    <p className="font-medium text-slate-800">
                      {booking.day_name}, {booking.booking_date}
                    </p>
                    <p>{sport}</p>
                    <p>
                      {booking.time_slot} - {getResourceName(sport)} {booking.court_number}
                    </p>
                    {booking.user_name ? <p>{booking.user_name}</p> : null}
                    {createdAt ? <p>Created {createdAt}</p> : null}
                  </div>
                  {group.isDuplicate ? <span>Image {index + 1}</span> : null}
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={booking.image_url}
                  alt={`Confirmation for ${getResourceLabel(sport, booking.court_number)}`}
                  className="max-h-[70vh] w-full rounded-md border border-slate-200 object-contain"
                />
                {isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => handleDelete(booking.id, booking.image_url)}
                    disabled={deletingId === booking.id}
                    className="mt-3 rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {deletingId === booking.id ? "Deleting..." : "Delete this booking"}
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
