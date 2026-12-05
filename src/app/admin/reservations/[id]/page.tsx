import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DURATIONS } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { occupiedTableIds } from "@/lib/host-rule";
import { serviceRules } from "@/lib/settings";
import { listSlots, zonedParts } from "@/lib/time";
import { queryValue } from "@/lib/validators";
import { cancelReservationAction, enqueueAssignAction, updateReservationAction } from "@/server/reservation-actions";
import { requirePermission } from "@/server/session";
import { StatusOptions } from "@/components/forms";
import { Field, Flash, PageIntro, StatusBadge, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Reservation", description: "Update a Harbor & Rye reservation from the host desk." };

export default async function AdminReservationPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("reservations.update");
  const { id } = await params;
  const query = await searchParams;
  const rules = await serviceRules();
  const reservation = await prisma.reservation.findUnique({
    where: { id },
    include: { table: true, user: { select: { name: true, email: true } } },
  });
  if (!reservation) notFound();
  const tables = await prisma.table.findMany({ orderBy: [{ seats: "asc" }, { name: "asc" }] });
  const occupied = await occupiedTableIds(reservation.start, reservation.end, reservation.id);
  const parts = zonedParts(reservation.start, rules.timezone);
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const currentTime = `${parts.hour}:${parts.minute}`;
  const slots = listSlots(rules.openTime, rules.lastSeating);
  const timeOptions = slots.includes(currentTime) ? slots : [currentTime, ...slots];
  const minutes = Math.round((reservation.end.getTime() - reservation.start.getTime()) / 60000);
  const duration = DURATIONS.includes(minutes as (typeof DURATIONS)[number]) ? minutes : 90;

  return (
    <div className="grid max-w-3xl gap-4">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro
        eyebrow={reservation.code}
        title={reservation.guestName}
        lede={`Booked by ${reservation.user.name}. Current window ${formatWhen(reservation.start, rules.timezone)}.`}
      />
      <p>
        <StatusBadge value={reservation.status} />
      </p>
      <form action={updateReservationAction} className={`${panelClass} grid gap-4`}>
        <input type="hidden" name="id" value={reservation.id} />
        <Field label="Guest name">
          <input className={inputClass} name="guestName" required minLength={2} maxLength={80} defaultValue={reservation.guestName} />
        </Field>
        <Field label="Party size">
          <input className={inputClass} name="partySize" type="number" min={1} max={12} required defaultValue={reservation.partySize} />
        </Field>
        <Field label="Date">
          <input className={inputClass} type="date" name="date" required defaultValue={date} />
        </Field>
        <Field label="Time">
          <select className={inputClass} name="time" defaultValue={currentTime}>
            {timeOptions.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Hold">
          <select className={inputClass} name="duration" defaultValue={String(duration)}>
            {DURATIONS.map((value) => (
              <option key={value} value={value}>
                {value} minutes
              </option>
            ))}
          </select>
        </Field>
        <Field label="Status">
          <select className={inputClass} name="status" defaultValue={reservation.status}>
            <StatusOptions kind="reservation" current={reservation.status} />
          </select>
        </Field>
        <Field label="Table" hint="Busy means another requested or seated party already holds it for the current window. Saving checks the time on this form.">
          <select className={inputClass} name="tableId" defaultValue={reservation.tableId ?? ""}>
            <option value="">No table</option>
            {tables.map((table) => (
              <option key={table.id} value={table.id}>
                {table.name} · {table.seats} · {table.zone}
                {occupied.has(table.id) ? " · busy" : ""}
                {table.active ? "" : " · inactive"}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Notes">
          <textarea className={inputClass} name="notes" maxLength={500} rows={4} defaultValue={reservation.notes} />
        </Field>
        <SubmitButton label="Save reservation" pendingLabel="Saving…" />
      </form>
      <div className="flex flex-wrap gap-3">
        <form action={enqueueAssignAction}>
          <input type="hidden" name="reservationId" value={reservation.id} />
          <SubmitButton label="Queue host rule" pendingLabel="Queuing…" variant="ghost" />
        </form>
        {reservation.status === "requested" || reservation.status === "seated" ? (
          <form action={cancelReservationAction}>
            <input type="hidden" name="id" value={reservation.id} />
            <input type="hidden" name="return" value="desk" />
            <SubmitButton label="Cancel" pendingLabel="Cancelling…" variant="danger" />
          </form>
        ) : null}
      </div>
    </div>
  );
}
