import type { Metadata } from "next";
import Link from "next/link";
import { ORDER_STATUSES, RESERVATION_STATUSES, labelOf } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { serviceRules } from "@/lib/settings";
import { dayRange, formatClock, todayISO } from "@/lib/time";
import { requireDesk } from "@/server/session";
import { BarList } from "@/components/charts";
import { PageIntro, btnPrimary, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Overview",
  description: "Covers tonight and pickup orders by status at Harbor & Rye.",
};

export default async function AdminHomePage() {
  const user = await requireDesk();
  const rules = await serviceRules();
  const today = todayISO(new Date(), rules.timezone);
  const range = dayRange(today, rules.timezone);
  const tonight = range
    ? await prisma.reservation.findMany({
        where: { start: { gte: range.start, lt: range.end } },
        select: { status: true, partySize: true, tableId: true },
      })
    : [];
  const coversByStatus = RESERVATION_STATUSES.map((status) => {
    const value = tonight.filter((row) => row.status === status).reduce((sum, row) => sum + row.partySize, 0);
    return { label: labelOf(status), value, display: `${value} covers` };
  });
  const headline = tonight
    .filter((row) => row.status === "requested" || row.status === "seated" || row.status === "completed")
    .reduce((sum, row) => sum + row.partySize, 0);
  const waiting = tonight.filter((row) => row.status === "requested" && !row.tableId).reduce((sum, row) => sum + row.partySize, 0);
  const grouped = await prisma.order.groupBy({ by: ["status"], _count: { _all: true } });
  const orderRows = ORDER_STATUSES.map((status) => {
    const found = grouped.find((row) => row.status === status);
    const value = found?._count._all ?? 0;
    return { label: labelOf(status), value, display: String(value) };
  });

  return (
    <div>
      <PageIntro
        eyebrow={`Signed in as ${user.name}`}
        title="Tonight on the book"
        lede={`${formatClock(rules.openTime)} to ${formatClock(rules.closeTime)}. Auto-seat is ${rules.autoSeatEnabled ? "on, so a free table is marked seated" : "off, so a free table is only suggested"}.`}
      />
      <div className="mb-6 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/admin/host">
          Open the host board
        </Link>
        <Link className={btnPrimary} href="/api/reservations/export">
          Export reservations
        </Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <section className={panelClass}>
          <p className="text-sm text-muted">Covers tonight</p>
          <p className="font-display text-5xl">{headline}</p>
          <p className="mt-2 text-sm text-muted">Requested, seated, and completed. {waiting} covers are still waiting without a table.</p>
        </section>
        <section className={`${panelClass} lg:col-span-2`}>
          <h2 className="mb-3 font-display text-2xl">Covers by status</h2>
          <BarList rows={coversByStatus} label="Covers tonight by reservation status" />
        </section>
        <section className={`${panelClass} lg:col-span-3`}>
          <h2 className="mb-3 font-display text-2xl">Pickup orders by status</h2>
          <BarList rows={orderRows} label="Orders grouped by status" />
        </section>
      </div>
    </div>
  );
}
