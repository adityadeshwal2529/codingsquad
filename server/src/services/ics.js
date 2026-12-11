const fmt = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const esc = (s) => String(s ?? "").replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

// .ics fallback for people who do not use Google Calendar
export function buildIcs(meeting) {
  const end = new Date(new Date(meeting.startTime).getTime() + (meeting.durationMins || 60) * 60000);
  const desc = [meeting.description, meeting.meetLink ? `Join: ${meeting.meetLink}` : ""].filter(Boolean).join("\n");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Coding Squad//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${meeting._id}@codingsquad`,
    `DTSTAMP:${fmt(new Date())}`,
    `DTSTART:${fmt(meeting.startTime)}`,
    `DTEND:${fmt(end)}`,
    `SUMMARY:${esc(meeting.title)}`,
    `DESCRIPTION:${esc(desc)}`,
    meeting.meetLink ? `URL:${meeting.meetLink}` : "",
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}
