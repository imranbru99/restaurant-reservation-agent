import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen, money } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { DataList, EmptyState, Flash, PageIntro, StatusBadge, btnPrimary, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Your book",
  description: "Upcoming Harbor & Rye reservations and pickup orders on your account.",
};

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rules = await serviceRules();
  const [reservations, orders] = await Promise.all([
    prisma.reservation.findMany({
      where: { userId: user.id, start: { gte: new Date(Date.now() - 6 * 60 * 60 * 1000) } },
      orderBy: { start: "asc" },
      include: { table: true },
      take: 6,
    }),
    prisma.order.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      include: { lines: true },
      take: 4,
    }),
  ]);

  return (
    <div>
      <Flash notice={queryValue(query.notice)} error={queryValue(query.error)} />
      <PageIntro
        eyebrow="Harbor & Rye"
        title={`Good evening, ${user.name.split(" ")[0]}`}
        lede="Request a table against the real floor, or send a pickup order to the side door. Totals are calculated in the kitchen's ledger, in cents."
      />
      <div className="mb-8 flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/reservations/new">
          Request a table
        </Link>
        <Link className={btnPrimary} href="/orders/new">
          Order pickup
        </Link>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 font-display text-2xl">Reservations</h2>
          {reservations.length === 0 ? (
            <EmptyState title="No upcoming tables" body="The book is clear on your account." href="/reservations/new" action="Request a table" />
          ) : (
            <ul className="grid gap-3">
              {reservations.map((reservation) => (
                <li key={reservation.id} className={panelClass}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link className="font-semibold" href={`/reservations/${reservation.id}`}>
                        {reservation.code}
                      </Link>
                      <p className="text-sm text-muted">
                        {formatWhen(reservation.start, rules.timezone)} · party of {reservation.partySize}
                      </p>
                      <p className="mt-1 text-sm">{reservation.table ? reservation.table.name : "Waiting on a table"}</p>
                    </div>
                    <StatusBadge value={reservation.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section>
          <h2 className="mb-3 font-display text-2xl">Pickup orders</h2>
          {orders.length === 0 ? (
            <EmptyState title="No orders yet" body="The menu is open for pickup while dishes are marked available." href="/orders/new" action="Start an order" />
          ) : (
            <ul className="grid gap-3">
              {orders.map((order) => (
                <li key={order.id} className={panelClass}>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <Link className="font-semibold" href={`/orders/${order.id}`}>
                        {order.code}
                      </Link>
                      <DataList
                        rows={[
                          { label: "For", value: order.guestName },
                          { label: "Total", value: money(order.totalCents) },
                        ]}
                      />
                    </div>
                    <StatusBadge value={order.status} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
