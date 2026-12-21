// Dates from the API are plain "YYYY-MM-DD" strings. Format them in UTC so they never shift a day.
const full = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });

export const formatDate = (iso) => (iso ? full.format(new Date(iso)) : "");

export function formatDateRange(start, end) {
  if (!end || end === start) return formatDate(start);
  return `${formatDate(start)} – ${formatDate(end)}`;
}

/** "14:30" → "2:30 pm" */
export function formatTime(hhmm) {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${h >= 12 ? "pm" : "am"}`;
}

export function dateParts(iso) {
  const d = new Date(iso);
  return { day: d.getUTCDate(), month: monthShort.format(d) };
}

export const paragraphs = (text) => (text ?? "").split(/\n\s*\n/).filter(Boolean);
