import type { Metadata } from "next";
import { getSetting, publicBrand, serviceRules } from "@/lib/settings";
import { queryValue } from "@/lib/validators";
import { saveSettingsAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Settings", description: "Harbor & Rye service hours and the auto-seat flag." };

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, rules, timezone] = await Promise.all([publicBrand(), serviceRules(), getSetting("timezone", "America/New_York")]);
  return (
    <div className="max-w-2xl">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro
        eyebrow="Desk"
        title="Restaurant settings"
        lede="Auto-seat marks a fitting table seated as soon as the host rule finds one. Turn it off and the same rule only suggests the table."
      />
      <form action={saveSettingsAction} className={`${panelClass} grid gap-4`}>
        <Field label="Restaurant name">
          <input className={inputClass} name="restaurantName" required defaultValue={brand.restaurantName} />
        </Field>
        <Field label="Host email">
          <input className={inputClass} name="supportEmail" type="email" required defaultValue={brand.supportEmail} />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" required defaultValue={brand.phone} />
        </Field>
        <Field label="Street">
          <input className={inputClass} name="address" required defaultValue={brand.address} />
        </Field>
        <Field label="City line">
          <input className={inputClass} name="cityLine" required defaultValue={brand.cityLine} />
        </Field>
        <Field label="Open" hint="24-hour time, such as 17:00.">
          <input className={inputClass} name="openTime" required defaultValue={rules.openTime} pattern="([01]\d|2[0-3]):[0-5]\d" />
        </Field>
        <Field label="Last seating">
          <input className={inputClass} name="lastSeating" required defaultValue={rules.lastSeating} pattern="([01]\d|2[0-3]):[0-5]\d" />
        </Field>
        <Field label="Close" hint="Reservations must finish by this time.">
          <input className={inputClass} name="closeTime" required defaultValue={rules.closeTime} pattern="([01]\d|2[0-3]):[0-5]\d" />
        </Field>
        <Field label="Default hold">
          <select className={inputClass} name="holdMinutes" defaultValue={String(rules.holdMinutes)}>
            <option value="60">60 minutes</option>
            <option value="90">90 minutes</option>
            <option value="120">120 minutes</option>
          </select>
        </Field>
        <Field label="Time zone">
          <input className={inputClass} name="timezone" required defaultValue={timezone} />
        </Field>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" name="autoSeatEnabled" value="yes" defaultChecked={rules.autoSeatEnabled} />
          <span>Auto-seat when a table fits. This is the autoSeatEnabled flag.</span>
        </label>
        <SubmitButton label="Save settings" pendingLabel="Saving…" />
      </form>
    </div>
  );
}
