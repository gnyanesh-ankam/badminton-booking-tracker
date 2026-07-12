import type { Booking, BookingGroup } from "@/lib/types";

export function getBookingSport(booking: Pick<Booking, "sport">) {
  return booking.sport === "Table Tennis" ? "Table Tennis" : "Badminton";
}

export function getResourceName(sport: string) {
  return sport === "Table Tennis" ? "Table" : "Court";
}

export function getResourceLabel(sport: string, courtNumber: number) {
  return `${getResourceName(sport)} ${courtNumber}`;
}

export function getBookingKey(bookingDate: string, timeSlot: string, sport: string, courtNumber: number) {
  return `${bookingDate}__${timeSlot}__${sport}__${courtNumber}`;
}

export function groupBookings(bookings: Booking[]) {
  const groups = new Map<string, BookingGroup>();

  for (const booking of bookings) {
    const sport = getBookingSport(booking);
    const key = getBookingKey(booking.booking_date, booking.time_slot, sport, booking.court_number);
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
      sport,
      courtNumber: booking.court_number,
      bookings: [booking],
      isDuplicate: false
    });
  }

  return groups;
}
