"use client";

import { TIME_SLOTS } from "@/lib/constants";
import { getResourceLabel, groupBookings } from "@/lib/bookings";
import type { Booking, BookingGroup } from "@/lib/types";

type WeekDay = {
  dayName: string;
  shortDay: string;
  date: string;
  label: string;
};

type BookingTableProps = {
  bookings: Booking[];
  weekDays: WeekDay[];
  isLoading: boolean;
  onSelectGroup: (group: BookingGroup) => void;
};

export function BookingTable({ bookings, weekDays, isLoading, onSelectGroup }: BookingTableProps) {
  const groups = groupBookings(bookings);

  return (
    <section className="rounded-lg bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:p-5">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold text-ink">View Table</h2>
          <p className="mt-1 text-sm text-slate-600">Monday to Saturday active week bookings.</p>
        </div>
        {isLoading ? <span className="text-sm text-slate-500">Loading bookings...</span> : null}
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-[820px] border-collapse text-left text-sm">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 border border-slate-200 bg-slate-100 px-3 py-3 font-semibold text-slate-700">
                Day
              </th>
              {TIME_SLOTS.map((slot) => (
                <th key={slot} className="border border-slate-200 bg-slate-100 px-3 py-3 font-semibold text-slate-700">
                  {slot}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {weekDays.map((day) => (
              <tr key={day.date}>
                <th className="sticky left-0 z-10 w-32 border border-slate-200 bg-white px-3 py-3 font-medium text-slate-800">
                  {day.label}
                </th>
                {TIME_SLOTS.map((slot) => {
                  const cellGroups = Array.from(groups.values())
                    .filter((group) => group.bookingDate === day.date && group.timeSlot === slot)
                    .sort((a, b) => a.sport.localeCompare(b.sport) || a.courtNumber - b.courtNumber);

                  return (
                    <td key={`${day.date}-${slot}`} className="h-20 border border-slate-200 px-3 py-2 align-top">
                      {cellGroups.length === 0 ? (
                        <span className="text-slate-300">-</span>
                      ) : (
                        <div className="flex flex-col items-start gap-1">
                          {cellGroups.map((group) => (
                            <button
                              key={group.key}
                              type="button"
                              onClick={() => onSelectGroup(group)}
                              className={`text-left font-medium underline-offset-2 hover:underline ${
                                group.isDuplicate ? "text-red-600" : "text-blue-600"
                              }`}
                            >
                              {getResourceLabel(group.sport, group.courtNumber)}
                            </button>
                          ))}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
