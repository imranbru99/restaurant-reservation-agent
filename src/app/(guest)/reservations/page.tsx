import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { EmptyState, Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "My reservations", description: "Reservations on your Harbor & Rye account." };

export default async function ReservationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const rules = await serviceRules();
  const reservations = await prisma.reservation.findMany({
    where: { userId: user.id },
    orderBy: { start: "desc" },
    include: { table: true },
  });
  return (
    <div>
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Book" title="My reservations" lede="Each row is one party, one window of time, and either a table or a wait." />
      {reservations.length === 0 ? (
        <EmptyState title="Nothing on the book" body="Request a time and the host rule will look for a free table." href="/reservations/new" action="Request a table" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <caption className="sr-only">Your reservations</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th className="py-2 pr-3">Code</th>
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
                    <Link className="font-semibold" href={`/reservations/${reservation.id}`}>
                      {reservation.code}
                    </Link>
                    <div className="text-muted">{reservation.guestName}</div>
                  </td>
                  <td className="py-3 pr-3">{formatWhen(reservation.start, rules.timezone)}</td>
                  <td className="py-3 pr-3">{reservation.partySize}</td>
                  <td className="py-3 pr-3">{reservation.table?.name ?? "Waiting"}</td>
                  <td className="py-3">
                    <StatusBadge value={reservation.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className={`${panelClass} mt-6 text-sm text-muted`}>
        A held table stays blocked while the reservation is requested or seated. Cancelling releases it.
      </p>
    </div>
  );
}
