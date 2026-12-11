// Helpers and shared class names for the Meetings page.

export const JOIN_WINDOW_MIN = 10; // Join button becomes active this many minutes before start

const IST = "Asia/Kolkata";

export const inputClass =
  "w-full rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-gray-100 placeholder:text-gray-400 focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-600/30";

export const labelClass =
  "mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300";

export const primaryBtnClass =
  "inline-flex items-center justify-center rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-green-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600/50 disabled:cursor-not-allowed disabled:opacity-60";

export const ghostBtnClass =
  "inline-flex items-center justify-center rounded-lg border border-gray-300 dark:border-gray-700 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-600/50";

export const formatDate = (iso) =>
  new Date(iso).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: IST,
  });

export const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: IST,
  });

export const formatMonthYear = (date = new Date()) =>
  date.toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: IST,
  });

export function formatDuration(totalMinutes) {
  const mins = Math.max(0, Math.round(totalMinutes || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m} min`;
  if (m === 0) return `${h} hr`;
  return `${h} hr ${m} min`;
}

export function getTimeLeft(iso) {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) {
    return { done: true, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }
  const total = Math.floor(diff / 1000);
  return {
    done: false,
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

// True from JOIN_WINDOW_MIN minutes before the start until the meeting ends.
export function canJoinNow(meeting) {
  const start = new Date(meeting.startTime).getTime();
  const end = start + meeting.durationMin * 60 * 1000;
  const now = Date.now();
  return now >= start - JOIN_WINDOW_MIN * 60 * 1000 && now < end;
}

// Value for the "min" attribute of <input type="datetime-local">.
export function getLocalDateTimeMin() {
  const d = new Date(Date.now() - new Date().getTimezoneOffset() * 60000);
  return d.toISOString().slice(0, 16);
}

const toIcsDate = (d) =>
  new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

const escIcs = (s) =>
  String(s || "")
    .replace(/\\/g, "\\\\")
    .replace(/([,;])/g, "\\$1")
    .replace(/\n/g, "\\n");

// .ics fallback so a meeting can be added to any calendar app.
export function downloadIcs(meeting) {
  const end = new Date(
    new Date(meeting.startTime).getTime() + meeting.durationMin * 60 * 1000
  );
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Team Meetings//EN",
    "BEGIN:VEVENT",
    `UID:${meeting.id}@team-meetings`,
    `DTSTAMP:${toIcsDate(new Date())}`,
    `DTSTART:${toIcsDate(meeting.startTime)}`,
    `DTEND:${toIcsDate(end)}`,
    `SUMMARY:${escIcs(meeting.title)}`,
    `DESCRIPTION:${escIcs(`Join: ${meeting.meetLink}`)}`,
    `URL:${meeting.meetLink}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], {
    type: "text/calendar;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${meeting.title.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}