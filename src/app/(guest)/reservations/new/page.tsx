import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { can } from "@/lib/permissions";
import { serviceRules } from "@/lib/settings";
import { addDaysISO, listSlots, todayISO, zonedDateTime } from "@/lib/time";
import { queryValue } from "@/lib/validators";
import { requireUser } from "@/server/session";
import { ReservationForm } from "@/components/forms";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Request a table",
  description: "Ask Harbor & Rye for a table that fits your party and is free for the hold.",
};

export default async function NewReservationPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  if (!can(user, "reservations.create")) redirect("/forbidden");
  const query = await searchParams;
  const rules = await serviceRules();
  const now = new Date();
  const today = todayISO(now, rules.timezone);
  const all = listSlots(rules.openTime, rules.lastSeating);
  const remaining = all.filter((slot) => {
    const start = zonedDateTime(today, slot, rules.timezone);
    return start !== null && start.getTime() > now.getTime() + 5 * 60 * 1000;
  });
  const defaultDate = remaining.length > 0 ? today : addDaysISO(today, 1);
  const slots = remaining.length > 0 ? remaining : all;
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro
        eyebrow="Book"
        title="Request a table"
        lede="The server checks the floor before it answers. If a table fits, it is held. If auto-seat is on, you are marked seated. If the room cannot take the party, the request stays requested with a wait note."
      />
      <div className={panelClass}>
        <ReservationForm
          guestName={user.name}
          slots={slots}
          minDate={today}
          maxDate={addDaysISO(today, 60)}
          defaultDate={defaultDate}
          defaultDuration={rules.holdMinutes}
        />
      </div>
    </div>
  );
}
