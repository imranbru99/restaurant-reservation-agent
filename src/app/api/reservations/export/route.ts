import { NextResponse } from "next/server";
import { toCsv } from "@/lib/csv";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { can } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return new NextResponse("Sign in required.", { status: 401 });
  if (!can(user, "reservations.export")) return new NextResponse("Forbidden.", { status: 403 });
  const rules = await serviceRules();
  const rows = await prisma.reservation.findMany({
    orderBy: { start: "asc" },
    include: { table: true, user: { select: { email: true, name: true } } },
  });
  const csv = toCsv(
    ["code", "guestName", "partySize", "start", "end", "table", "zone", "status", "notes", "bookerName", "bookerEmail"],
    rows.map((row) => [
      row.code,
      row.guestName,
      row.partySize,
      formatWhen(row.start, rules.timezone),
      formatWhen(row.end, rules.timezone),
      row.table?.name ?? "",
      row.table?.zone ?? "",
      row.status,
      row.notes,
      row.user.name,
      row.user.email,
    ]),
  );
  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=\"harbor-rye-reservations.csv\"",
      "Cache-Control": "no-store",
    },
  });
}
