import type { Metadata } from "next";
import Image from "next/image";
import { publicBrand } from "@/lib/settings";
import { panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "About",
  description:
    "Harbor & Rye opened in 2016 in a former chandlery on Commercial Wharf. Forty-four seats, a wood hearth, and a rye list poured in the room.",
};

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="grid gap-8">
      <header>
        <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">The room</p>
        <h1 className="mt-2 font-display text-5xl">A chandlery turned dining room</h1>
        <p className="mt-4 max-w-3xl text-lg text-muted">
          {brand.restaurantName} opened in 2016 at {brand.address}, {brand.cityLine}. The building kept marine charts for the
          working harbor. The dining room still faces the boats. Dinner is the only service. The side door is the pickup window.
        </p>
      </header>
      <Image
        src="/media/harbor-room.svg"
        alt="Line drawing of three harbor windows above a banquette"
        width={960}
        height={420}
        unoptimized
        className="w-full rounded-2xl border border-line bg-elev"
      />
      <section className="grid gap-4 md:grid-cols-3">
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Elena Voss, chef</h2>
          <p className="mt-2 text-sm text-muted">
            Elena cooked on a grill in Lisbon and at an oyster counter in Boston before she opened the hearth here. The cod,
            the cured salmon, and the brown butter on the little gems are hers.
          </p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Chris Daley, host</h2>
          <p className="mt-2 text-sm text-muted">
            Chris runs the book. He would rather leave a party requested than invent a table. When the Family table is out, a
            party of ten waits. He does not split them across the bar unless they ask.
          </p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl">June Pell, bar</h2>
          <p className="mt-2 text-sm text-muted">
            June pours rye from Maine and the Hudson Valley. Cocktails stay in the room. Coffee, ginger beer, and the food
            menu are what leave through the pickup door.
          </p>
        </article>
      </section>
      <section className={panelClass}>
        <h2 className="font-display text-2xl">Forty-four seats</h2>
        <p className="mt-2 text-muted">
          Two deuces at the bar, a window deuce, a banquette deuce, three four-tops, a six-top on the harbor row, the eight-seat
          Rye Room, and the ten-seat Family table. Nora Voss owns the restaurant and keeps the books. The host desk in this
          app is the same floor Chris works.
        </p>
      </section>
    </article>
  );
}
