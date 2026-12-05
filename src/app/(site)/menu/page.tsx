import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { money } from "@/lib/format";
import { groupMenu } from "@/lib/menu";
import { btnPrimary, panelClass } from "@/components/ui";

export const metadata: Metadata = {
  title: "Menu",
  description: "The Harbor & Rye evening menu: raw bar, hearth, sides, dessert, and what can leave for pickup.",
};

export default async function MenuPage() {
  const items = await prisma.menuItem.findMany({ orderBy: { name: "asc" } });
  const groups = groupMenu(items);
  return (
    <article className="grid gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.14em] text-accent">Evening menu</p>
          <h1 className="mt-2 font-display text-5xl">What the hearth is cooking</h1>
          <p className="mt-3 max-w-2xl text-muted">
            Dishes marked in the room only are poured or plated at the table. Everything else can be ordered for pickup while
            it is available. Sold-out dishes stay listed so you can see what the kitchen eighty-sixed.
          </p>
        </div>
        <Link className={btnPrimary} href="/orders/new">
          Order pickup
        </Link>
      </header>
      {groups.map((group) => (
        <section key={group.section}>
          <h2 className="font-display text-3xl">{group.section}</h2>
          <ul className="mt-3 grid gap-3">
            {group.items.map((item) => (
              <li key={item.id} className={`${panelClass} flex flex-wrap items-start justify-between gap-3`}>
                <div>
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  {item.description ? <p className="mt-1 text-sm text-muted">{item.description}</p> : null}
                  <p className="mt-2 text-sm">{item.available ? "Available for pickup" : "In the room only, or sold out"}</p>
                </div>
                <p className="font-semibold">{money(item.priceCents)}</p>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  );
}
