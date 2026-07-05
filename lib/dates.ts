import { DAY_LABELS, DAYS, type DayName } from "@/lib/constants";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDateOnlyUtcMs(date: Date) {
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

function getWeekDaysFromStart(weekStartDate: string) {
  const startMs = Date.parse(`${weekStartDate}T00:00:00.000Z`);

  return DAYS.map((dayName, index) => {
    const date = new Date(startMs + index * DAY_MS);
    const formattedDate = new Intl.DateTimeFormat("en-IN", {
      day: "2-digit",
      month: "short",
      timeZone: "UTC"
    }).format(date);

    return {
      dayName,
      shortDay: DAY_LABELS[index],
      date: toDateInputValue(date),
      label: `${DAY_LABELS[index]}, ${formattedDate}`
    };
  });
}

export function getISTNow(now = new Date()) {
  return new Date(now.getTime() + IST_OFFSET_MS);
}

export function getMondayOfWeek(date: Date) {
  const day = date.getUTCDay();
  const daysSinceMonday = (day + 6) % 7;
  const mondayMs = getDateOnlyUtcMs(date) - daysSinceMonday * DAY_MS;

  return new Date(mondayMs);
}

export function getActiveWeekStart(now = new Date()) {
  const istNow = getISTNow(now);
  const istDay = istNow.getUTCDay();
  const istHour = istNow.getUTCHours();
  const monday = getMondayOfWeek(istNow);

  if (istDay === 0 || (istDay === 6 && istHour >= 21)) {
    return toDateInputValue(new Date(monday.getTime() + 7 * DAY_MS));
  }

  return toDateInputValue(monday);
}

export function getActiveWeekDays(now = new Date()) {
  return getWeekDaysFromStart(getActiveWeekStart(now));
}

export function getWeekDays(weekStartDate: string) {
  return getWeekDaysFromStart(weekStartDate);
}

export function getDateForDay(weekStartDate: string, dayName: DayName) {
  const dayIndex = DAYS.indexOf(dayName);
  const startMs = Date.parse(`${weekStartDate}T00:00:00.000Z`);

  return toDateInputValue(new Date(startMs + dayIndex * DAY_MS));
}
