import type { Metadata } from "next";
import { publicBrand } from "@/lib/settings";
import { submitContactAction } from "@/server/admin-actions";
import { Field, Flash, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";
import { queryValue } from "@/lib/validators";
import { formatClock } from "@/lib/time";

export const metadata: Metadata = {
  title: "Contact",
  description: "Write the Harbor & Rye host desk about a reservation, a pickup order, or the Rye Room.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const brand = await publicBrand();
  return (
    <article className="grid gap-8 md:grid-cols-[1fr_1fr]">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Host desk</p>
        <h1 className="mt-2 font-display text-5xl">Write the floor</h1>
        <p className="mt-4 text-muted">
          {brand.restaurantName} reads these notes at {brand.supportEmail}. For a table tonight, request it on the book so the
          host rule can check inventory. Use this form for private dining, a press note, or a correction.
        </p>
        <div className={`${panelClass} mt-6 text-sm`}>
          <p className="font-semibold text-ink">{brand.address}</p>
          <p>{brand.cityLine}</p>
          <p className="mt-2">{brand.phone}</p>
          <p>{brand.supportEmail}</p>
          <p className="mt-2 text-muted">
            Dinner {formatClock(brand.openTime)} to {formatClock(brand.closeTime)}. Last seating {formatClock(brand.lastSeating)}.
          </p>
        </div>
      </header>
      <div>
        <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
        <form action={submitContactAction} className={`${panelClass} grid gap-4`}>
          <div className="absolute left-[-9999px]" aria-hidden="true">
            <label>
              Company
              <input name="company" tabIndex={-1} autoComplete="off" />
            </label>
          </div>
          <Field label="Name">
            <input className={inputClass} name="name" required minLength={2} maxLength={80} autoComplete="name" />
          </Field>
          <Field label="Email">
            <input className={inputClass} name="email" type="email" required maxLength={120} autoComplete="email" />
          </Field>
          <Field label="Subject">
            <input className={inputClass} name="subject" required minLength={3} maxLength={120} />
          </Field>
          <Field label="Message">
            <textarea className={inputClass} name="message" required minLength={10} maxLength={4000} rows={6} />
          </Field>
          <SubmitButton label="Send to the desk" pendingLabel="Sending…" />
        </form>
      </div>
    </article>
  );
}
