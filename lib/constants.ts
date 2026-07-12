export const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
export const TIME_SLOTS = ["6-7", "7-8", "8-9", "9-10", "18-19", "19-20", "20-21"] as const;
export const COURTS = [1, 2, 3, 4] as const;
export const SPORTS = ["Badminton", "Table Tennis"] as const;

export const STORAGE_BUCKET = "booking-confirmations";

export type DayName = (typeof DAYS)[number];
export type TimeSlot = (typeof TIME_SLOTS)[number];
export type CourtNumber = (typeof COURTS)[number];
export type Sport = (typeof SPORTS)[number];
