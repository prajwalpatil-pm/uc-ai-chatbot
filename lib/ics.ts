const pad = (n: number) => String(n).padStart(2, "0");
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
const stamp = (d: Date, h = 10) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(h)}0000`;

export function buildIcs(title: string, note: string, days: number, from = new Date()) {
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//UC AI//Reminder//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${Date.now()}-${days}@uc-ai`, `DTSTAMP:${stamp(from, from.getHours())}`, `DTSTART:${stamp(d, 10)}`, `DTEND:${stamp(d, 10).replace("T100000", "T103000")}`,
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(note)}`,
    "BEGIN:VALARM", "TRIGGER:PT0S", "ACTION:DISPLAY", `DESCRIPTION:${esc(title)}`, "END:VALARM", "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
}

export function downloadIcs(title: string, note: string, days: number) {
  const blob = new Blob([buildIcs(title, note, days)], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "uc-ai-reminder.ics";
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
