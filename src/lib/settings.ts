import type { Db } from "@/lib/db";
import { prisma } from "@/lib/db";
import { RESTAURANT_ZONE } from "@/lib/time";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function lockBook(db: Db) {
  await db.setting.upsert({
    where: { key: "bookingLock" },
    update: { value: String(Date.now()) },
    create: { key: "bookingLock", value: String(Date.now()) },
  });
}

export async function serviceRules() {
  const [openTime, closeTime, lastSeating, holdMinutes, timezone, autoSeat] = await Promise.all([
    getSetting("openTime", "17:00"),
    getSetting("closeTime", "22:30"),
    getSetting("lastSeating", "21:00"),
    getSetting("holdMinutes", "90"),
    getSetting("timezone", RESTAURANT_ZONE),
    getSetting("autoSeatEnabled", "true"),
  ]);
  const hold = Number(holdMinutes);
  return {
    openTime,
    closeTime,
    lastSeating,
    holdMinutes: Number.isInteger(hold) ? hold : 90,
    timezone,
    autoSeatEnabled: autoSeat === "true",
  };
}

export async function publicBrand() {
  const [restaurantName, supportEmail, phone, address, cityLine, openTime, closeTime, lastSeating] = await Promise.all([
    getSetting("restaurantName", "Harbor & Rye"),
    getSetting("supportEmail", "host@harborandrye.test"),
    getSetting("phone", "(207) 555-0194"),
    getSetting("address", "18 Commercial Wharf"),
    getSetting("cityLine", "Portland, Maine 04101"),
    getSetting("openTime", "17:00"),
    getSetting("closeTime", "22:30"),
    getSetting("lastSeating", "21:00"),
  ]);
  return { restaurantName, supportEmail, phone, address, cityLine, openTime, closeTime, lastSeating };
}
