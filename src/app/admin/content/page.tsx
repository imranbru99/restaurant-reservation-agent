import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { queryValue } from "@/lib/validators";
import { deletePlanAction, deleteTestimonialAction, savePlanAction, saveTestimonialAction } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";
import { Field, Flash, PageIntro, inputClass, panelClass } from "@/components/ui";
import { SubmitButton } from "@/components/submit-button";

export const metadata: Metadata = { title: "Content", description: "Dining offers and guest quotes for Harbor & Rye." };

export default async function ContentPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requirePermission("content.write");
  const query = await searchParams;
  const [quotes, plans] = await Promise.all([
    prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  return (
    <div className="grid gap-8">
      <Flash error={queryValue(query.error)} notice={queryValue(query.notice)} />
      <PageIntro eyebrow="Site" title="Content" lede="Quotes and dining offers on the public site. These are meals and a private room, not software tiers." />
      <section className="grid gap-4">
        <h2 className="font-display text-3xl">Guest quotes</h2>
        {quotes.map((quote) => (
          <form key={quote.id} action={saveTestimonialAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={quote.id} />
            <Field label="Name">
              <input className={inputClass} name="name" required defaultValue={quote.name} />
            </Field>
            <Field label="Place">
              <input className={inputClass} name="role" required defaultValue={quote.role} />
            </Field>
            <Field label="Quote">
              <textarea className={inputClass} name="quote" required rows={3} defaultValue={quote.quote} />
            </Field>
            <Field label="Sort">
              <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={quote.sortOrder} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="published" value="yes" defaultChecked={quote.published} />
              Published
            </label>
            <SubmitButton label="Save quote" pendingLabel="Saving…" />
          </form>
        ))}
        {quotes.map((quote) => (
          <form key={`delete-${quote.id}`} action={deleteTestimonialAction} className="flex items-center gap-3 text-sm">
            <input type="hidden" name="id" value={quote.id} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="confirm" value="yes" required />
              Remove {quote.name}
            </label>
            <SubmitButton label="Delete quote" pendingLabel="Removing…" variant="danger" />
          </form>
        ))}
        <form action={saveTestimonialAction} className={`${panelClass} grid gap-3`}>
          <h3 className="font-display text-2xl">Add a quote</h3>
          <Field label="Name">
            <input className={inputClass} name="name" required minLength={2} maxLength={80} />
          </Field>
          <Field label="Place">
            <input className={inputClass} name="role" required minLength={2} maxLength={80} />
          </Field>
          <Field label="Quote">
            <textarea className={inputClass} name="quote" required minLength={12} maxLength={400} rows={3} />
          </Field>
          <Field label="Sort">
            <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={quotes.length} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" value="yes" defaultChecked />
            Published
          </label>
          <SubmitButton label="Add quote" pendingLabel="Saving…" />
        </form>
      </section>
      <section className="grid gap-4">
        <h2 className="font-display text-3xl">Dining offers</h2>
        {plans.map((plan) => (
          <form key={plan.id} action={savePlanAction} className={`${panelClass} grid gap-3`}>
            <input type="hidden" name="id" value={plan.id} />
            <Field label="Name">
              <input className={inputClass} name="name" required defaultValue={plan.name} />
            </Field>
            <Field label="Price">
              <input className={inputClass} name="price" required defaultValue={plan.price} />
            </Field>
            <Field label="Period">
              <input className={inputClass} name="period" required defaultValue={plan.period} />
            </Field>
            <Field label="Description">
              <textarea className={inputClass} name="description" required rows={2} defaultValue={plan.description} />
            </Field>
            <Field label="Features" hint="One line each.">
              <textarea className={inputClass} name="features" required rows={4} defaultValue={plan.features} />
            </Field>
            <Field label="Sort">
              <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={plan.sortOrder} />
            </Field>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" name="highlighted" value="yes" defaultChecked={plan.highlighted} />
              Highlight on the pricing page
            </label>
            <SubmitButton label="Save offer" pendingLabel="Saving…" />
          </form>
        ))}
        {plans.map((plan) => (
          <form key={`delete-${plan.id}`} action={deletePlanAction} className="flex items-center gap-3 text-sm">
            <input type="hidden" name="id" value={plan.id} />
            <label className="flex items-center gap-2">
              <input type="checkbox" name="confirm" value="yes" required />
              Remove {plan.name}
            </label>
            <SubmitButton label="Delete offer" pendingLabel="Removing…" variant="danger" />
          </form>
        ))}
        <form action={savePlanAction} className={`${panelClass} grid gap-3`}>
          <h3 className="font-display text-2xl">Add an offer</h3>
          <Field label="Name">
            <input className={inputClass} name="name" required />
          </Field>
          <Field label="Price">
            <input className={inputClass} name="price" required />
          </Field>
          <Field label="Period">
            <input className={inputClass} name="period" required defaultValue="per guest" />
          </Field>
          <Field label="Description">
            <textarea className={inputClass} name="description" required minLength={10} rows={2} />
          </Field>
          <Field label="Features">
            <textarea className={inputClass} name="features" required rows={4} />
          </Field>
          <Field label="Sort">
            <input className={inputClass} name="sortOrder" type="number" min={0} max={999} defaultValue={plans.length} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="highlighted" value="yes" />
            Highlight
          </label>
          <SubmitButton label="Add offer" pendingLabel="Saving…" />
        </form>
      </section>
    </div>
  );
}
