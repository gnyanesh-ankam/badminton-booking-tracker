export type Booking = {
  id: string;
  week_start_date: string;
  booking_date: string;
  day_name: string;
  time_slot: string;
  sport?: string | null;
  court_number: number;
  user_name: string | null;
  image_url: string;
  created_at: string;
};

export type BookingGroup = {
  key: string;
  bookingDate: string;
  dayName: string;
  timeSlot: string;
  sport: string;
  courtNumber: number;
  bookings: Booking[];
  isDuplicate: boolean;
};
