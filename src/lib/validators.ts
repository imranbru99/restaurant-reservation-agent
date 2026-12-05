import { DURATIONS, ORDER_STATUSES, RESERVATION_STATUSES, ZONES } from "@/lib/constants";
import { withinService } from "@/lib/time";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function queryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "");
}

export function singleLine(value: string) {
  return value.replace(/[\r\n]+/g, " ").replace(/\s+/g, " ").trim();
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/dashboard";
  }
  return value.slice(0, 200);
}

export function landingPath(role: string, nextPath: string) {
  if (role === "USER") {
    return nextPath.startsWith("/admin") ? "/dashboard" : nextPath;
  }
  if (nextPath === "/dashboard" || nextPath === "/login" || nextPath === "/register") {
    return "/admin";
  }
  return nextPath;
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (!/^[0-9+().\-\s]{7,20}$/.test(phone)) return "phone" as const;
  return null;
}

export function validateNotes(notes: string, max = 500) {
  if (notes.length > max) return "notes" as const;
  return null;
}

export function parseCents(raw: string) {
  if (!/^\d+(\.\d{1,2})?$/.test(raw)) return null;
  const [dollars, fraction = ""] = raw.split(".");
  const cents = Number(dollars) * 100 + Number(fraction.padEnd(2, "0"));
  if (!Number.isInteger(cents) || cents < 0 || cents > 100_000_00) return null;
  return cents;
}

export function validatePartySize(raw: string) {
  if (!/^\d+$/.test(raw)) return null;
  const size = Number(raw);
  if (!Number.isInteger(size) || size < 1 || size > 12) return null;
  return size;
}

export function validateSeats(raw: string) {
  if (!/^\d+$/.test(raw)) return null;
  const seats = Number(raw);
  if (!Number.isInteger(seats) || seats < 1 || seats > 20) return null;
  return seats;
}

export function validateDurationChoice(raw: string) {
  const duration = Number(raw);
  if (!DURATIONS.includes(duration as (typeof DURATIONS)[number])) return null;
  return duration;
}

export function validateServiceWindow(
  start: Date,
  end: Date,
  rules: { openTime: string; closeTime: string; timezone: string },
) {
  const minutes = (end.getTime() - start.getTime()) / 60000;
  if (!Number.isFinite(minutes) || minutes < 30 || minutes > 240) return "duration" as const;
  if (!withinService(start, end, rules.openTime, rules.closeTime, rules.timezone)) return "window" as const;
  return null;
}

export function validateBookingLead(start: Date, now = new Date()) {
  if (start.getTime() < now.getTime() + 5 * 60 * 1000) return "past" as const;
  if (start.getTime() > now.getTime() + 60 * 24 * 60 * 60 * 1000) return "horizon" as const;
  return null;
}

export function validateReservationStatus(value: string) {
  return isOneOf(value, RESERVATION_STATUSES);
}

export function validateOrderStatus(value: string) {
  return isOneOf(value, ORDER_STATUSES);
}

export function validateZone(value: string) {
  return isOneOf(value, ZONES);
}

export function validateClock(value: string) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function validateSlug(value: string) {
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value) && value.length <= 80;
}

export function validateTimeZone(value: string) {
  try {
    Intl.DateTimeFormat("en-US", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}
