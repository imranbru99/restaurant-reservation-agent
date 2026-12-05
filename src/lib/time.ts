export const RESTAURANT_ZONE = "America/New_York";

export function zonedParts(date: Date, timeZone = RESTAURANT_ZONE) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const bag: Record<string, string> = {};
  for (const part of fmt.formatToParts(date)) {
    if (part.type !== "literal") bag[part.type] = part.value;
  }
  let hour = bag.hour ?? "00";
  if (hour === "24") hour = "00";
  return {
    year: bag.year ?? "0000",
    month: bag.month ?? "01",
    day: bag.day ?? "01",
    hour,
    minute: bag.minute ?? "00",
  };
}

export function zonedDateTime(dateISO: string, timeHHMM: string, timeZone = RESTAURANT_ZONE) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateISO);
  const time = /^(\d{2}):(\d{2})$/.exec(timeHHMM);
  if (!match || !time) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(time[1]);
  const minute = Number(time[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || hour > 23 || minute > 59) return null;

  let utc = Date.UTC(year, month - 1, day, hour, minute, 0);
  for (let i = 0; i < 4; i += 1) {
    const local = zonedParts(new Date(utc), timeZone);
    const asUtc = Date.UTC(
      Number(local.year),
      Number(local.month) - 1,
      Number(local.day),
      Number(local.hour),
      Number(local.minute),
    );
    const desired = Date.UTC(year, month - 1, day, hour, minute);
    const delta = desired - asUtc;
    if (delta === 0) break;
    utc += delta;
  }
  const date = new Date(utc);
  const check = zonedParts(date, timeZone);
  if (
    check.year !== match[1] ||
    check.month !== match[2] ||
    check.day !== match[3] ||
    check.hour !== time[1] ||
    check.minute !== time[2]
  ) {
    return null;
  }
  return date;
}

export function todayISO(now = new Date(), timeZone = RESTAURANT_ZONE) {
  const parts = zonedParts(now, timeZone);
  return `${parts.year}-${parts.month}-${parts.day}`;
}

export function addDaysISO(iso: string, days: number) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  const utc = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  utc.setUTCDate(utc.getUTCDate() + days);
  const year = utc.getUTCFullYear();
  const month = String(utc.getUTCMonth() + 1).padStart(2, "0");
  const day = String(utc.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dayRange(iso: string, timeZone = RESTAURANT_ZONE) {
  const start = zonedDateTime(iso, "00:00", timeZone);
  const end = zonedDateTime(addDaysISO(iso, 1), "00:00", timeZone);
  if (!start || !end) return null;
  return { start, end };
}

export function toMinutes(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  if (minutes < 0 || minutes > 24 * 60) return null;
  return minutes;
}

export function listSlots(open: string, lastSeating: string, step = 30) {
  const start = toMinutes(open);
  const end = toMinutes(lastSeating);
  if (start === null || end === null || end < start) return [];
  const slots: string[] = [];
  for (let cursor = start; cursor <= end; cursor += step) {
    const hour = String(Math.floor(cursor / 60)).padStart(2, "0");
    const minute = String(cursor % 60).padStart(2, "0");
    slots.push(`${hour}:${minute}`);
  }
  return slots;
}

export function withinService(start: Date, end: Date, openTime: string, closeTime: string, timeZone = RESTAURANT_ZONE) {
  const open = toMinutes(openTime);
  const close = toMinutes(closeTime);
  if (open === null || close === null || close <= open) return false;
  const startParts = zonedParts(start, timeZone);
  const endParts = zonedParts(end, timeZone);
  const startDay = `${startParts.year}-${startParts.month}-${startParts.day}`;
  const endDay = `${endParts.year}-${endParts.month}-${endParts.day}`;
  if (startDay !== endDay) return false;
  const startMin = Number(startParts.hour) * 60 + Number(startParts.minute);
  const endMin = Number(endParts.hour) * 60 + Number(endParts.minute);
  return startMin >= open && endMin <= close && endMin > startMin;
}

export function formatClock(value: string) {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) return value;
  const hour = Number(match[1]);
  const minute = match[2];
  const suffix = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${hour12}:${minute} ${suffix}`;
}
