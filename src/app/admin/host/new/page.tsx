import type { Metadata } from "next";
import { serviceRules } from "@/lib/settings";
import { addDaysISO, listSlots, todayISO, zonedDateTime } from "@/lib/time";
import { queryValue } from "@/lib/validators";
import { requirePermission } from "@/server/session";
import { ReservationForm } from "@/components/forms";
import { Flash, PageIntro, panelClass } from "@/components/ui";

export const metadata: Metadata = { title: "Book a call-in", description: "Add a Harbor & Rye reservation from the host stand." };

export default async function HostNewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requirePermission("reservations.create");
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
  return (
    <div className="max-w-xl">
      <Flash error={queryValue(query.error)} />
      <PageIntro
        eyebrow="Floor"
        title="Book a call-in"
        lede="The reservation is stored on your account, under the guest name you type. The host rule still has to find a free table."
      />
      <div className={panelClass}>
        <ReservationForm
          guestName=""
          slots={remaining.length > 0 ? remaining : all}
          minDate={today}
          maxDate={addDaysISO(today, 60)}
          defaultDate={defaultDate}
          defaultDuration={rules.holdMinutes}
          returnTo="desk"
        />
      </div>
      <p className="mt-3 text-sm text-muted">Booking as {user.name}.</p>
    </div>
  );
}
