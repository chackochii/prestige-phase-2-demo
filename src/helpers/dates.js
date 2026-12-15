// Dates are worked out in Sydney time. History shows Sydney and India time.

const SYDNEY = "Australia/Sydney";
const INDIA = "Asia/Kolkata";
const DAY = 86400000;

/** "YYYY-MM-DD" in Sydney for a moment in time. */
export const isoDay = (value = new Date()) => new Date(value).toLocaleDateString("en-CA", { timeZone: SYDNEY });

/** Adds days to a "YYYY-MM-DD". */
export const addDays = (day, count) => new Date(new Date(`${day}T00:00:00Z`).getTime() + count * DAY).toISOString().slice(0, 10);

// Fixed-date public holidays; the ones that move each year are not covered.
const HOLIDAYS = ["01-01", "01-26", "04-25", "12-25", "12-26"];

/** The next `count` working days, starting tomorrow. */
export function nextWorkdays(count = 10) {
  const days = [];
  for (let day = addDays(isoDay(), 1); days.length < count; day = addDays(day, 1)) {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    if (weekday !== 0 && weekday !== 6 && !HOLIDAYS.includes(day.slice(5))) days.push(day);
  }
  return days;
}

const isDayOnly = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);

export function formatDay(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  if (!value) return "-";
  const date = new Date(isDayOnly(value) ? `${value}T00:00:00Z` : value);
  return date.toLocaleDateString("en-AU", { ...options, timeZone: isDayOnly(value) ? "UTC" : SYDNEY });
}

export const formatSlot = (day) => formatDay(day, { weekday: "short", day: "numeric", month: "short" });

const clock = (value, timeZone) => new Date(value).toLocaleTimeString("en-AU", { hour: "numeric", minute: "2-digit", timeZone });

export const formatTime = (value) => `${formatDay(value)}, ${clock(value, SYDNEY)}`;

/** Both clocks. India can be on the day before, so its date is shown when it differs. */
export function formatBothTimes(value) {
  const day = (timeZone) => new Date(value).toLocaleDateString("en-AU", { day: "numeric", month: "short", timeZone });
  const indiaDay = day(INDIA) === day(SYDNEY) ? "" : `${day(INDIA)}, `;
  return { sydney: `${formatTime(value)} Sydney`, india: `${indiaDay}${clock(value, INDIA)} India` };
}

export function addYears(day, count) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCFullYear(date.getUTCFullYear() + count);
  return date.toISOString().slice(0, 10);
}

/** Whole calendar days from a day (or moment) until today. */
export function daysSince(value) {
  if (!value) return 0;
  const from = isDayOnly(value) ? value : isoDay(value);
  return Math.max(0, Math.round((new Date(isoDay()) - new Date(from)) / DAY));
}
