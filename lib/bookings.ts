import type { Booking, BookingGroup } from "@/lib/types";

export function getBookingKey(bookingDate: string, timeSlot: string, courtNumber: number) {
  return `${bookingDate}__${timeSlot}__${courtNumber}`;
}

export function groupBookings(bookings: Booking[]) {
  const groups = new Map<string, BookingGroup>();

  for (const booking of bookings) {
    const key = getBookingKey(booking.booking_date, booking.time_slot, booking.court_number);
    const existing = groups.get(key);

    if (existing) {
      existing.bookings.push(booking);
      existing.isDuplicate = existing.bookings.length > 1;
      continue;
    }

    groups.set(key, {
      key,
      bookingDate: booking.booking_date,
      dayName: booking.day_name,
      timeSlot: booking.time_slot,
      courtNumber: booking.court_number,
      bookings: [booking],
      isDuplicate: false
    });
  }

  return groups;
}
