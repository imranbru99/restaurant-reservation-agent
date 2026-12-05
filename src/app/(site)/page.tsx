import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";
import { formatClock } from "@/lib/time";
import { JsonLd } from "@/components/json-ld";
import { btnGhost, btnPrimary, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Dinner on Commercial Wharf",
  description:
    "Harbor & Rye holds real tables on Commercial Wharf and packs pickup from the evening menu. Request a party size and a time. The host rule looks for a free table that fits.",
};

export default async function HomePage() {
  const brand = await publicBrand();
  const [quotes, posts, plans] = await Promise.all([
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" }, take: 2 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);
  const base = process.env.APP_URL || "http://localhost:3000";

  return (
    <div className="grid gap-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: brand.restaurantName,
          servesCuisine: "American",
          acceptsReservations: "True",
          telephone: brand.phone,
          email: brand.supportEmail,
          url: base,
          address: {
            "@type": "PostalAddress",
            streetAddress: brand.address,
            addressLocality: "Portland",
            addressRegion: "ME",
            postalCode: "04101",
            addressCountry: "US",
          },
        }}
      />
      <section className={`${panelClass} grid gap-6 md:grid-cols-[1.4fr_0.8fr] md:items-end`}>
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent">Portland, Maine</p>
          <h1 className="mt-2 font-display text-5xl leading-tight">A table with your name on it, or a bag at the side door.</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted">
            {brand.restaurantName} books the dining room against the tables that are actually on the floor. Ask for a time and a
            party size. If a table fits and is free for the whole hold, it is yours. If the room is full, the request stays on
            the book with a wait note instead of a made-up seat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/reservations/new">
              Request a table
            </Link>
            <Link className={btnGhost} href="/orders/new">
              Order pickup
            </Link>
            <Link className={btnGhost} href="/menu">
              Read the menu
            </Link>
          </div>
        </div>
        <div className="rounded-2xl bg-brand p-5 text-brand-ink">
          <p className="text-sm uppercase tracking-[0.14em]">Tonight</p>
          <p className="mt-2 font-display text-3xl">
            {formatClock(brand.openTime)} – {formatClock(brand.closeTime)}
          </p>
          <p className="mt-3 text-sm">
            Last seating {formatClock(brand.lastSeating)}. Forty-four seats across the bar, the windows, the harbor row, and the
            private rooms. Pickup is food from the same kitchen, priced in cents on the server.
          </p>
          <p className="mt-4 text-sm">
            {brand.address}
            <br />
            {brand.cityLine}
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["The book matches the floor", "Each reservation points at one table, or at none. A deuce does not take the Rye Room while a two-top is open."],
          ["Pickup without a courier", "Order what is marked available. The total is the sum of menu prices times quantity, stored in cents. There is no delivery desk."],
          ["A host still runs the room", "Auto-seat can mark a fitting table seated. Turn it off and the same rule only suggests the table until a host confirms."],
        ].map(([title, body]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-2 text-sm text-muted">{body}</p>
          </article>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-3xl">What guests say after a Friday</h2>
          <Link href="/about" className="text-sm font-semibold text-brand">
            About the room
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className={panelClass}>
              <p className="text-base">{quote.quote}</p>
              <footer className="mt-3 text-sm text-muted">
                {quote.name}, {quote.role}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-display text-3xl">Dining offers</h2>
          <Link href="/pricing" className="text-sm font-semibold text-brand">
            See pricing
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => (
            <article key={plan.id} className={panelClass}>
              <h3 className="font-display text-2xl">{plan.name}</h3>
              <p className="mt-2 text-lg font-semibold">
                {plan.price} <span className="text-sm font-normal text-muted">{plan.period}</span>
              </p>
              <p className="mt-2 text-sm text-muted">{plan.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl">From the journal</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {posts.map((post) => (
            <article key={post.id} className={panelClass}>
              <h3 className="font-display text-2xl">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p className="mt-2 text-sm text-muted">{post.excerpt}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
