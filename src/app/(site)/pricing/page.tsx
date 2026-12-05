import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Pricing",
  description: "Weeknight supper, the harbor tasting, and the Rye Room buyout at Harbor & Rye. These are dining offers, not software plans.",
};

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="grid gap-6">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Dining</p>
        <h1 className="mt-2 font-display text-5xl">What an evening costs</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">
          These are meals and a private room, not a subscription. A la carte prices live on the menu. Tax is added at the
          table. Pickup orders use the menu prices and do not include a delivery fee because nothing is delivered.
        </p>
      </header>
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <section key={plan.id} className={`${panelClass} ${plan.highlighted ? "ring-2 ring-brand" : ""}`}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 text-2xl font-semibold">{plan.price}</p>
            <p className="text-sm text-muted">{plan.period}</p>
            <p className="mt-3 text-sm">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm text-muted">
              {plan.features.split("\n").filter(Boolean).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </article>
  );
}
