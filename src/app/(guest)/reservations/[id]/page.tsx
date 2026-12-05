import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { serviceRules } from "@/lib/settings";
import { requireUser } from "@/server/session";
import { queryValue } from "@/lib/validators";
import { cancelReservationAction } from "@/server/reservation-actions";
import { DataList, Flash, PageIntro, StatusBadge, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Reservation", description: "A Harbor & Rye reservation on your account." };

export default async function ReservationDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const rules = await serviceRules();
  const reservation = await prisma.reservation.findUnique({ where: { id }, include: { table: true } });
  if (!reservation || reservation.userId !== user.id) notFound();
  const canCancel = (reservation.status === "requested" || reservation.status === "seated") && reservation.start.getTime() > Date.now();
  return (
    <div className="max-w-3xl">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow={reservation.code} title={reservation.guestName} lede="One party, one hold, and the table the host rule could find." />
      <section className={`${panelClass} grid gap-4`}>
        <StatusBadge value={reservation.status} />
        <DataList
          rows={[
            { label: "Party", value: String(reservation.partySize) },
            { label: "Starts", value: formatWhen(reservation.start, rules.timezone) },
            { label: "Ends", value: formatWhen(reservation.end, rules.timezone) },
            { label: "Table", value: reservation.table ? `${reservation.table.name} · ${reservation.table.zone}` : "None yet" },
          ]}
        />
        {reservation.notes ? <p className="whitespace-pre-wrap text-sm">{reservation.notes}</p> : null}
      </section>
      {canCancel ? (
        <form action={cancelReservationAction} className={`${panelClass} mt-4`}>
          <input type="hidden" name="id" value={reservation.id} />
          <p className="mb-3 text-sm text-muted">Cancelling releases the table for this window.</p>
          <SubmitButton label="Cancel reservation" pendingLabel="Cancelling…" variant="danger" />
        </form>
      ) : null}
    </div>
  );
}
