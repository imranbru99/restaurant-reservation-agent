import type { Metadata } from "next";
import Link from "next/link";
import { RESERVATION_STATUSES } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { addDaysISO, dayRange, todayISO } from "@/lib/time";
import { requirePermission } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { Flash, PageIntro, StatusBadge, btnGhost, btnPrimary, inputClass } from "@/components/ui";

export const metadata: Metadata = { title: "Host board", description: "Tonight's reservations at Harbor & Rye." };

export default async function HostBoardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("reservations.read.all");
  const query = await searchParams;
  const rules = await serviceRules();
  const today = todayISO(new Date(), rules.timezone);
  const requestedDate = queryValue(query.date);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(requestedDate) ? requestedDate : today;
  const status = queryValue(query.status) || "active";
  const range = dayRange(date, rules.timezone);
  const statusWhere =
    status === "all"
      ? {}
      : status === "active"
        ? { status: { in: ["requested", "seated"] } }
        : RESERVATION_STATUSES.includes(status as (typeof RESERVATION_STATUSES)[number])
          ? { status }
          : { status: { in: ["requested", "seated"] } };
  const reservations = range
    ? await prisma.reservation.findMany({
        where: { start: { gte: range.start, lt: range.end }, ...statusWhere },
        orderBy: { start: "asc" },
        include: { table: true, user: { select: { email: true } } },
      })
    : [];

  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Floor" title="Host board" lede="Move a party, confirm a suggested table, or leave a request waiting when the room is full." />
      <div className="mb-4 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/admin/host/new">
          Book a call-in
        </Link>
        <Link className={btnGhost} href="/api/reservations/export">
          Export CSV
        </Link>
      </div>
      <form className="mb-4 flex flex-wrap items-end gap-3" method="get">
        <label className="grid gap-1 text-sm">
          <span className="font-semibold">Date</span>
          <input className={inputClass} type="date" name="date" defaultValue={date} min={addDaysISO(today, -14)} max={addDaysISO(today, 60)} />
        </label>
        <label className="grid gap-1 text-sm">
          <span className="font-semibold">Status</span>
          <select className={inputClass} name="status" defaultValue={status}>
            <option value="active">Requested and seated</option>
            <option value="all">All</option>
            {RESERVATION_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <button className={btnPrimary} type="submit">
          Show
        </button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-collapse text-sm">
          <caption className="sr-only">Reservations for {date}</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th className="py-2 pr-3">Guest</th>
              <th className="py-2 pr-3">When</th>
              <th className="py-2 pr-3">Party</th>
              <th className="py-2 pr-3">Table</th>
              <th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {reservations.map((reservation) => (
              <tr key={reservation.id} className="border-b border-line">
                <td className="py-3 pr-3">
                  <Link className="font-semibold" href={`/admin/reservations/${reservation.id}`}>
                    {reservation.guestName}
                  </Link>
                  <div className="text-muted">{reservation.code}</div>
                </td>
                <td className="py-3 pr-3">{formatWhen(reservation.start, rules.timezone)}</td>
                <td className="py-3 pr-3">{reservation.partySize}</td>
                <td className="py-3 pr-3">{reservation.table ? `${reservation.table.name} · ${reservation.table.zone}` : "Waiting"}</td>
                <td className="py-3">
                  <StatusBadge value={reservation.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {reservations.length === 0 ? <p className="mt-4 text-sm text-muted">No reservations in this slice of the book.</p> : null}
      </div>
    </div>
  );
}
