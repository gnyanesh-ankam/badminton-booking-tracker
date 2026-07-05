import { DAY_LABELS, DAYS, type DayName } from "@/lib/constants";

const IST_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

type IstParts = {
  year: number;
  monthIndex: number;
  date: number;
  day: number;
  hour: number;
};

function getIstParts(now = new Date()): IstParts {
  const istDate = new Date(now.getTime() + IST_OFFSET_MS);

  return {
    year: istDate.getUTCFullYear(),
    monthIndex: istDate.getUTCMonth(),
    date: istDate.getUTCDate(),
    day: istDate.getUTCDay(),
    hour: istDate.getUTCHours()
  };
}

function dateOnlyUtcMs(year: number, monthIndex: number, date: number) {
  return Date.UTC(year, monthIndex, date);
}

function toDateInputValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

export function getActiveWeekStart(now = new Date()) {
  const ist = getIstParts(now);
  const todayUtcMs = dateOnlyUtcMs(ist.year, ist.monthIndex, ist.date);
  const daysSinceMonday = (ist.day + 6) % 7;
  let mondayUtcMs = todayUtcMs - daysSinceMonday * DAY_MS;

  if (ist.day === 6 && ist.hour >= 21) {
    mondayUtcMs += 7 * DAY_MS;
  }

  return toDateInputValue(new Date(mondayUtcMs));
}

export function getWeekDays(weekStartDate: string) {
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

export function getDateForDay(weekStartDate: string, dayName: DayName) {
  const dayIndex = DAYS.indexOf(dayName);
  const startMs = Date.parse(`${weekStartDate}T00:00:00.000Z`);

  return toDateInputValue(new Date(startMs + dayIndex * DAY_MS));
}
