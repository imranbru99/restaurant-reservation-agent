import type { Db } from "@/lib/db";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export async function allocateCode(db: Db, prefix: "HR" | "PU") {
  for (let attempt = 0; attempt < 8; attempt += 1) {
    let body = "";
    for (let i = 0; i < 6; i += 1) {
      body += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
    }
    const code = `${prefix}-${body}`;
    if (prefix === "HR") {
      const existing = await db.reservation.findUnique({ where: { code }, select: { id: true } });
      if (!existing) return code;
    } else {
      const existing = await db.order.findUnique({ where: { code }, select: { id: true } });
      if (!existing) return code;
    }
  }
  throw new Error("Could not allocate a confirmation code.");
}
